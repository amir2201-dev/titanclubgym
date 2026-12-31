// Moteur three.js des aperçus d'exercices.
// Les mouvements, les corps (homme et femme) et le matériel viennent de TalktoFit 3D Exercises
// (https://github.com/cihataykas/talktofit-3d-exercises, licence MIT) : fichiers dans public/ttf, lecteur dans lib/ttf.
// Une seule scène et un seul moteur de rendu pour toute la page : chaque aperçu demande son image,
// puis elle est copiée dans son propre canevas. Cela évite d'ouvrir un contexte 3D par aperçu.
// three.js a besoin que le navigateur sache afficher de la 3D (WebGL) : sinon « chargerScene() » échoue.
// « chargerScene(true) » donne alors la même scène dessinée par le moteur logiciel du site (lib/rendu-logiciel.js),
// plus lent mais qui marche partout : il sert au grand aperçu.

const DONNEES = '/ttf';
const CHAMP = 6; // angle de vue étroit : presque sans déformation, comme le lecteur d'origine
const VERT = 0x3dff86, ROUGE = 0xff3b5c, ACIER = [0xd4dcde, 0xbac1c2];
// Pudeur : la poitrine du corps de femme est aplanie. Autour de chaque sein, la peau est retendue à plat
// (rayon en mètres sur le corps au repos, nombre de passes du calcul fait une fois par corps).
const GOMME = { rayon: 0.108, passes: 130, relax: 1.75 };
const GARDES = 26; // nombre de mouvements gardés en mémoire

const promesses = {};
export function chargerScene(logiciel = false) {
  const cle = logiciel ? 'logiciel' : 'webgl';
  if (!promesses[cle]) { promesses[cle] = construire(logiciel); promesses[cle].catch(() => { delete promesses[cle]; }); }
  return promesses[cle];
}

async function construire(logiciel) {
  // inutile de télécharger three.js si le navigateur a coupé la 3D
  const essai = document.createElement('canvas');
  if (!logiciel && !(essai.getContext('webgl2') || essai.getContext('webgl'))) throw new Error('pas de WebGL');

  const [T, { Library }, { Skin }, { paintMuscles, paintSpot }, { default: catalogue }, rendu] = await Promise.all([
    import('three'), import('./ttf/asset.js'), import('./ttf/skin.js'), import('./ttf/paint.js'), import('./apercus.json'),
    logiciel ? import('./rendu-logiciel.js') : null,
  ]);
  const bibli = new Library(DONNEES);

  const canvas = document.createElement('canvas');
  // couleur des muscles qui travaillent (partagée par la peau et par le moteur logiciel)
  const teinte = { tint: { value: new T.Color(VERT) }, bias: { value: 0 }, gain: { value: 1 }, most: { value: 0.8 } };
  const moteur = logiciel ? rendu.creerRenduLogiciel(T, canvas, teinte) : new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  let taille = 384;
  if (!logiciel) { moteur.setPixelRatio(1); moteur.setClearColor(0x000000, 0); }
  moteur.setSize(taille, taille, false);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(CHAMP, 1, 0.1, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0xb9c3cf, 1.5));
  for (const [force, x, y, z] of [[2.1, -2.5, 5, 3.5], [0.9, 2, 2, -3], [0.5, 1, 0, 2]]) {
    const l = new T.DirectionalLight(0xffffff, force);
    l.position.set(x, y, z);
    scene.add(l);
  }

  // ----- peau : une image par corps, et la couleur des muscles qui travaillent -----
  const peaux = new Map();
  // plat : ombrage à facettes calculé par la carte graphique (vignettes) ; sinon ombrage lisse (grand aperçu)
  function peau(sexe, plat = false) {
    const cleP = sexe + (plat ? '-plat' : '');
    if (!peaux.has(cleP)) {
      const p = new T.TextureLoader().loadAsync(bibli.skin(sexe)).then((map) => {
        map.colorSpace = T.SRGBColorSpace;
        map.flipY = false; // les corps comptent v depuis le haut de l'image
        map.anisotropy = 4;
        map.needsUpdate = true;
        const mat = new T.MeshStandardMaterial({ map, color: 0xcad5e1, roughness: 0.6, side: T.DoubleSide, flatShading: plat });
        mat.onBeforeCompile = (shader) => {
          for (const [nom, u] of Object.entries(teinte)) shader.uniforms['paint_' + nom] = u;
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute float paint;\nvarying float vPaint;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = paint;');
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying float vPaint;\nuniform vec3 paint_tint;\nuniform float paint_bias, paint_gain, paint_most;')
            .replace('#include <map_fragment>', `#include <map_fragment>
              float mark = smoothstep(0.0, 1.0, clamp(paint_bias + vPaint * paint_gain, 0.0, 1.0));
              diffuseColor.rgb = mix(diffuseColor.rgb, paint_tint, paint_most * mark);`);
        };
        return mat;
      });
      p.catch(() => peaux.delete(cleP));
      peaux.set(cleP, p);
    }
    return peaux.get(cleP);
  }

  // ----- matériel (repris du lecteur TalktoFit) -----
  function equipement(asset) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(asset.floats('positions'), 3));
    g.setAttribute('normal', new T.BufferAttribute(asset.floats('normals'), 3));
    g.setIndex(new T.BufferAttribute(asset.array('indices', Uint16Array), 1));
    let debut = 0;
    const mats = asset.header.colors.map((color, i) => {
      g.addGroup(debut, asset.header.counts[i], i);
      debut += asset.header.counts[i];
      return new T.MeshStandardMaterial({ color, roughness: 0.6, side: T.DoubleSide });
    });
    return new T.Mesh(g, mats);
  }
  function forme([genre, largeur, profondeur, color]) {
    const g = genre === 0 ? new T.CylinderGeometry(0.5, 0.5, 1, 24) : genre === 1 ? new T.BoxGeometry() : new T.SphereGeometry(0.5, 24, 16);
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: ACIER.includes(color) ? 0.35 : 0.72 }));
    mesh.scale.set(largeur, 1, profondeur);
    return mesh;
  }
  const HAUT = new T.Vector3(0, 1, 0), tete = new T.Vector3(), queue = new T.Vector3();
  function tendre(mesh, bouts, i) {
    queue.set(bouts[i], bouts[i + 1], bouts[i + 2]);
    tete.set(bouts[i + 3], bouts[i + 4], bouts[i + 5]);
    const longueur = queue.distanceTo(tete);
    mesh.visible = longueur > 0.0001;
    if (!mesh.visible) return;
    mesh.position.lerpVectors(queue, tete, 0.5);
    mesh.scale.y = longueur;
    mesh.quaternion.setFromUnitVectors(HAUT, tete.sub(queue).divideScalar(longueur));
  }
  function poser(mesh, t, i) {
    mesh.position.set(t[i], t[i + 1], t[i + 2]);
    mesh.quaternion.set(t[i + 3], t[i + 4], t[i + 5], t[i + 6]).normalize();
  }
  function ombres(taches) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x2 = c.getContext('2d');
    for (const [x, z, rayon, opacite] of taches) {
      const [cx, cy, r] = [(x + 1.25) * 204.8, (z + 1.25) * 204.8, rayon * 204.8];
      const f = x2.createRadialGradient(cx, cy, 0, cx, cy, r);
      f.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, opacite * 1.6)})`);
      f.addColorStop(1, 'rgba(0, 0, 0, 0)');
      x2.fillStyle = f;
      x2.fillRect(0, 0, 512, 512);
    }
    const mesh = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }

  // Repère sur le corps au repos les sommets autour de chaque pointe de poitrine. Chacun est ensuite placé, à chaque image,
  // à une moyenne fixe des sommets du bord de la zone : la peau y est tendue comme une membrane, sans relief.
  // Les poids de cette moyenne ne dépendent que du corps : ils sont calculés une fois par corps.
  const gommes = new Map();
  function zonesAGommer(skin, noms, sexe, corps) {
    if (gommes.has(corps)) return gommes.get(corps);
    if (sexe !== 'female') { const rien = { ids: [], bord: [], poids: new Float32Array(0) }; gommes.set(corps, rien); return rien; }
    const repos = skin.rest, n = skin.spans.length, taille = sexe === 'female' ? 1.71 : 1.82;
    const tronc = new Uint8Array(n);
    for (let i = 0, c = 0; i < n; i++) {
      let bras = 0;
      for (let j = 0; j < skin.spans[i]; j++, c++) if (/^(upper|fore|grip)/.test(noms[skin.bones[c]])) bras += skin.bind[4 * c + 3];
      tronc[i] = bras < 0.5 ? 1 : 0;
    }
    const rang = new Int32Array(n).fill(-1); // place du sommet parmi ceux de la zone
    const ids = [];
    for (const cote of [-1, 1]) {
      let pointe = -1;
      for (let i = 0; i < n; i++) {
        const y = repos[3 * i + 1] / taille;
        if (!tronc[i] || y < 0.69 || y > 0.8 || repos[3 * i] * cote < 0.03) continue;
        if (pointe < 0 || repos[3 * i + 2] > repos[3 * pointe + 2]) pointe = i;
      }
      if (pointe < 0) continue;
      for (let i = 0; i < n; i++) {
        if (tronc[i] && rang[i] < 0 && Math.hypot(repos[3 * i] - repos[3 * pointe], repos[3 * i + 1] - repos[3 * pointe + 1], repos[3 * i + 2] - repos[3 * pointe + 2]) < GOMME.rayon) { rang[i] = ids.length; ids.push(i); }
      }
    }
    const voisins = ids.map(() => new Set());
    const t = skin.triangles;
    for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) for (const autre of [t[i + (k + 1) % 3], t[i + (k + 2) % 3]]) if (rang[t[i + k]] >= 0) voisins[rang[t[i + k]]].add(autre);
    const bord = [...new Set(voisins.flatMap((v) => [...v]).filter((v) => rang[v] < 0))];
    const placeBord = new Map(bord.map((v, i) => [v, i]));
    const m = ids.length, nb = bord.length;
    const poids = new Float32Array(m * nb);
    const listes = voisins.map((v) => [...v]);
    const somme = new Float32Array(nb);
    for (let passe = 0; passe < GOMME.passes; passe++) {
      for (let i = 0; i < m; i++) {
        const ligne = poids.subarray(i * nb, (i + 1) * nb), v = listes[i];
        somme.fill(0);
        for (const autre of v) {
          if (rang[autre] < 0) somme[placeBord.get(autre)] += 1;
          else { const l2 = poids.subarray(rang[autre] * nb, (rang[autre] + 1) * nb); for (let k = 0; k < nb; k++) somme[k] += l2[k]; }
        }
        for (let k = 0; k < nb; k++) ligne[k] += GOMME.relax * (somme[k] / v.length - ligne[k]);
      }
    }
    // chaque ligne doit totaliser 1 (sinon le sommet glisserait vers l'origine)
    for (let i = 0; i < m; i++) { let somme = 0; for (let k = 0; k < nb; k++) somme += poids[i * nb + k]; for (let k = 0; k < nb; k++) poids[i * nb + k] /= somme || 1; }
    for (let i = 0; i < poids.length; i++) if (poids[i] < 0) poids[i] = 0;
    for (let i = 0; i < m; i++) { let t2 = 0; for (let k = 0; k < nb; k++) t2 += poids[i * nb + k]; for (let k = 0; k < nb; k++) poids[i * nb + k] /= t2 || 1; }
    const g = { ids, bord, poids };
    gommes.set(corps, g);
    return g;
  }
  function gommer(points, { ids, bord, poids }) {
    const nb = bord.length;
    for (let i = 0; i < ids.length; i++) {
      let x = 0, y = 0, z = 0;
      for (let k = 0; k < nb; k++) { const w = poids[i * nb + k], b = 3 * bord[k]; x += w * points[b]; y += w * points[b + 1]; z += w * points[b + 2]; }
      points[3 * ids[i]] = x; points[3 * ids[i] + 1] = y; points[3 * ids[i] + 2] = z;
    }
  }

  // ----- mouvements chargés -----
  const fiches = new Map(); // « id-sexe » → { promesse, e (prêt), vu }
  async function monter(id, sexe) {
    const clip = await bibli.clip(id, sexe);
    const { rig, prop, stationary, pieces = [], rigid = [] } = clip.header;
    const [os, mobile, fixe, matiere, matierePlate, ...machine] = await Promise.all([
      bibli.rig(rig),
      prop ? bibli.equipment(prop) : null,
      stationary ? bibli.equipment(stationary) : null,
      peau(sexe),
      peau(sexe, true),
      ...[...pieces.map(([nom]) => nom), ...rigid].map((nom) => bibli.equipment(nom)),
    ]);
    const skin = new Skin(clip, os);
    const groupe = new T.Group();
    const corps = new T.BufferGeometry();
    const n = skin.weld.length;
    for (const [nom, t] of [['position', 3], ['normal', 3], ['paint', 1]]) corps.setAttribute(nom, new T.BufferAttribute(new Float32Array(n * t), t));
    corps.setAttribute('uv', new T.BufferAttribute(os.array('uv', Uint16Array), 2, true));
    corps.setIndex(new T.BufferAttribute(skin.indices, 1));
    const gomme = zonesAGommer(skin, os.header.joints, sexe, rig);
    const figure = new T.Mesh(corps, matiere);
    figure.frustumCulled = false;
    groupe.add(figure);
    if (fixe) groupe.add(equipement(fixe));
    const tenus = [];
    if (mobile) {
      const mesh = equipement(mobile);
      const mains = skin.propJoints.length ? skin.propJoints : [null];
      mains.forEach((j, i) => tenus.push([j, i ? mesh.clone() : mesh]));
      groupe.add(...tenus.map(([, o]) => o));
    }
    const pieces2 = [];
    for (const p of clip.header.parts ?? []) {
      const mesh = forme(p);
      groupe.add(mesh);
      if (p.length === 4) pieces2.push(mesh); else tendre(mesh, p, 4);
    }
    machine.forEach((asset, i) => {
      const mesh = equipement(asset);
      if (i < pieces.length) poser(mesh, pieces[i].slice(1), 0);
      groupe.add(mesh);
    });
    const tournants = rigid.length ? groupe.children.slice(-rigid.length) : [];
    if (clip.header.shadows && !clip.header.water) groupe.add(ombres(clip.header.shadows));
    groupe.traverse((o) => { o.frustumCulled = false; });
    groupe.visible = false;
    scene.add(groupe);
    const parts = (catalogue[id]?.muscles ?? []).map((m) => 0.8 * m[1]);
    return { skin, groupe, corps, figure, gomme, matiere, matierePlate, tenus, pieces: pieces2, tournants, entete: clip.header, parts, peint: null };
  }
  function jeter(e) {
    scene.remove(e.groupe);
    e.groupe.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      for (const m of [o.material].flat()) {
        if (m.isMeshStandardMaterial && m.map) continue; // la peau est partagée
        m.map?.dispose();
        m.dispose();
      }
    });
  }
  const nomSexe = (s) => (s === 'F' ? 'female' : 'male');
  function fiche(id, sexe) {
    const cle = `${id}-${nomSexe(sexe)}`;
    let f = fiches.get(cle);
    if (!f) {
      f = { e: null, vu: performance.now(), promesse: null };
      f.promesse = monter(id, nomSexe(sexe)).then((e) => { f.e = e; return true; });
      f.promesse.catch(() => fiches.delete(cle));
      fiches.set(cle, f);
      if (fiches.size > GARDES) {
        // on libère les mouvements prêts qui n'ont pas servi depuis le plus longtemps
        const vieux = [...fiches].filter(([, x]) => x.e && performance.now() - x.vu > 3000).sort((a, b) => a[1].vu - b[1].vu);
        for (const [k, x] of vieux.slice(0, fiches.size - GARDES)) { jeter(x.e); fiches.delete(k); }
      }
    }
    return f;
  }
  // Promesse tenue quand le mouvement est prêt à être dessiné.
  const preparer = (id, sexe) => fiche(id, sexe).promesse;

  function peindre(e, erreur, faux) {
    const cle = erreur ? `${erreur.id}:${faux}` : 'muscles';
    if (e.peint === cle) return;
    e.peint = cle;
    const rayon = erreur && e.entete.guides?.[erreur.id]?.radius;
    const tache = erreur && rayon ? paintSpot(e.skin, erreur.region, rayon) : null;
    const poids = tache ?? paintMuscles(e.skin, e.parts, 0);
    e.tache = Boolean(tache);
    const attribut = e.corps.getAttribute('paint');
    e.skin.weld.forEach((id, i) => attribut.setX(i, poids[id]));
    attribut.needsUpdate = true;
  }

  const cible = new T.Vector3(), depuis = new T.Vector3();
  const cadre = (e, erreur) => (erreur && e.entete.guides?.[erreur.id]) || e.entete.camera;
  // Angle (autour de la verticale) de la vue conseillée : 0 = de face, π/2 = de profil.
  function vue(id, sexe, erreur) {
    const e = fiche(id, sexe).e;
    if (!e) return catalogue[id]?.vue ?? 0.7;
    const { from } = cadre(e, erreur);
    return Math.atan2(from[0], from[2]);
  }

  let courant = null;
  // Dessine le mouvement dans le canevas 2D donné (carré de « cote » pixels). p : avancement de 0 à 1.
  // options : lacet (angle de vue, sinon la vue conseillée), erreur { id, region } et faux (montrer l'erreur ou le bon geste).
  // Rend false tant que le mouvement n'est pas chargé.
  function rendre(ctx, cote, id, p, sexe, { lacet = null, erreur = null, faux = false } = {}) {
    const f = fiche(id, sexe);
    f.vu = performance.now();
    const e = f.e;
    if (!e) return false;
    if (courant !== e) { if (courant) courant.groupe.visible = false; e.groupe.visible = true; courant = e; }

    const { skin } = e;
    const forme2 = erreur && faux ? erreur.id : 'good';
    const presse = forme2 === 'tempo' && skin.rushes ? 2 : 1; // « trop rapide » : le bon geste à vitesse double
    const image = ((((p * presse) % 1) + 1) % 1) * skin.frames;
    const lisse = logiciel || cote > 300; // les vignettes se passent du calcul des normales, le plus coûteux
    e.figure.material = lisse ? e.matiere : e.matierePlate;
    skin.pose(Math.min(image, skin.frames - 0.001), { [forme2]: 1 }, false);
    gommer(skin.points, e.gomme);
    if (lisse) skin.shade(); // normales calculées après le lissage, sinon l'éclairage trahirait encore le relief
    const position = e.corps.getAttribute('position'), normale = e.corps.getAttribute('normal');
    for (let i = 0; i < skin.weld.length; i++) {
      const k = 3 * skin.weld[i];
      position.array[3 * i] = skin.points[k]; position.array[3 * i + 1] = skin.points[k + 1]; position.array[3 * i + 2] = skin.points[k + 2];
      if (lisse) { normale.array[3 * i] = skin.normals[k]; normale.array[3 * i + 1] = skin.normals[k + 1]; normale.array[3 * i + 2] = skin.normals[k + 2]; }
    }
    position.needsUpdate = true; if (lisse) normale.needsUpdate = true;
    for (const [j, o] of e.tenus) { if (j === null) o.position.copy(skin.bar); else skin.hold(j, o.position, o.quaternion); }
    e.pieces.forEach((m, i) => tendre(m, skin.ends, 6 * i));
    e.tournants.forEach((m, i) => poser(m, skin.places, 7 * i));

    peindre(e, erreur, faux);
    teinte.tint.value.set(e.tache ? (faux ? ROUGE : VERT) : VERT);
    teinte.most.value = e.tache ? 0.9 : 0.8;
    teinte.gain.value = e.tache ? 1.2 : 1;

    const c = cadre(e, erreur);
    depuis.set(c.from[0], c.from[1], c.from[2]).normalize();
    if (lacet !== null) {
      const h = Math.hypot(depuis.x, depuis.z);
      depuis.set(Math.sin(lacet) * h, depuis.y, Math.cos(lacet) * h);
    }
    const distance = Math.max(c.height, c.width) / (2 * Math.tan((CHAMP / 2) * Math.PI / 180));
    cible.set(c.center[0], c.center[1], c.center[2]);
    cam.position.copy(cible).addScaledVector(depuis, distance);
    cam.lookAt(cible);

    const voulue = logiciel ? (cote > 420 ? 640 : 384) : cote > 420 ? 768 : cote > 200 ? 384 : 256;
    if (voulue !== taille) { taille = voulue; moteur.setSize(taille, taille, false); }
    moteur.render(scene, cam);
    ctx.clearRect(0, 0, cote, cote);
    ctx.drawImage(canvas, 0, 0, cote, cote);
    return true;
  }

  // si le navigateur retire la 3D en cours de route, on le signale
  const perdue = (fn) => canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); fn(); });

  return { rendre, preparer, vue, perdue };
}
