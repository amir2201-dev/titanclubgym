// Moteur three.js des aperçus d'exercices : personnage et matériel en 3D, avec éclairage et ombres portées.
// Une seule scène et un seul moteur de rendu pour toute la page : chaque aperçu demande son image,
// puis elle est copiée dans son propre canevas. Cela évite d'ouvrir un contexte 3D par aperçu.
// three.js a besoin que le navigateur sache afficher de la 3D (WebGL) : sinon « chargerScene » échoue
// et le site affiche un message à la place des aperçus.

import { AZ, CIBLE, DEMI, TANGAGE, composer, rayon } from './personnage.mjs';
import { reglages } from './figure.mjs';

let promesse = null;
export function chargerScene() {
  if (!promesse) promesse = construire();
  return promesse;
}

async function construire() {
  // inutile de télécharger three.js si le navigateur a coupé la 3D
  const essai = document.createElement('canvas');
  if (!(essai.getContext('webgl2') || essai.getContext('webgl'))) throw new Error('pas de WebGL');

  const T = await import('three');
  const canvas = document.createElement('canvas');
  const moteur = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  let taille = 384;
  moteur.setPixelRatio(1);
  moteur.setSize(taille, taille, false);
  moteur.outputColorSpace = T.SRGBColorSpace;
  moteur.shadowMap.enabled = true;
  moteur.shadowMap.type = T.PCFSoftShadowMap;
  moteur.setClearColor(0x000000, 0);

  const scene = new T.Scene();
  const cam = new T.OrthographicCamera(-DEMI, DEMI, DEMI, -DEMI, 1, 900);
  const D = 340, cible = new T.Vector3(...CIBLE);
  const viser = (lacet) => {
    cam.position.set(cible.x + Math.sin(lacet) * Math.cos(TANGAGE) * D, cible.y + Math.sin(TANGAGE) * D, cible.z + Math.cos(lacet) * Math.cos(TANGAGE) * D);
    cam.lookAt(cible);
  };

  scene.add(new T.AmbientLight(0xffffff, 1.5));
  const cle = new T.DirectionalLight(0xffffff, 2.0); scene.add(cle); scene.add(cle.target);
  cle.castShadow = true; cle.shadow.mapSize.set(1024, 1024); cle.shadow.bias = -0.0008; cle.shadow.normalBias = 0.6;
  Object.assign(cle.shadow.camera, { left: -90, right: 90, top: 130, bottom: -40, near: 10, far: 560 });
  cle.target.position.copy(cible);

  // deux tons seulement (ombre, lumière) : l'aspect illustration à plat, mais avec du volume
  const tons = new T.DataTexture(new Uint8Array([172, 172, 172, 255, 255, 255, 255, 255]), 2, 1, T.RGBAFormat);
  tons.minFilter = T.NearestFilter; tons.magFilter = T.NearestFilter; tons.needsUpdate = true;
  const matieres = new Map();
  const matiere = (couleur, plat = false) => {
    const cle2 = (plat ? 'p' : 't') + couleur.c;
    if (!matieres.has(cle2)) matieres.set(cle2, plat ? new T.MeshBasicMaterial({ color: couleur.c }) : new T.MeshToonMaterial({ color: couleur.c, gradientMap: tons }));
    return matieres.get(cle2);
  };

  // sol : disque sombre, liseré vert, et ombre portée du personnage et du matériel
  const sol = new T.Group(); scene.add(sol);
  const disqueSol = new T.Mesh(new T.CircleGeometry(54, 56), new T.MeshBasicMaterial({ color: 0x18223a, transparent: true, opacity: 0.92 }));
  disqueSol.rotation.x = -Math.PI / 2; sol.add(disqueSol);
  const lisere = new T.Mesh(new T.RingGeometry(53, 54, 72), new T.MeshBasicMaterial({ color: 0x3dff86, transparent: true, opacity: 0.45 }));
  lisere.rotation.x = -Math.PI / 2; lisere.position.y = 0.05; sol.add(lisere);
  const ombre = new T.Mesh(new T.CircleGeometry(54, 40), new T.ShadowMaterial({ opacity: 0.36 }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.1; ombre.receiveShadow = true; sol.add(ombre);

  // ----- formes réutilisées d'une image à l'autre -----
  const reserves = new Map();
  function prendre(cle2, creer) {
    let r = reserves.get(cle2);
    if (!r) { r = { liste: [], n: 0 }; reserves.set(cle2, r); }
    if (r.n === r.liste.length) { const o = creer(); o.castShadow = true; o.receiveShadow = true; scene.add(o); r.liste.push(o); }
    const o = r.liste[r.n++]; o.visible = true; return o;
  }
  const galbes = new Map(); // profil → forme tournée autour de son axe, fermée aux deux bouts
  const galbe = (profil) => {
    if (!galbes.has(profil)) {
      const pts = [new T.Vector2(0.02, -0.5)];
      for (let i = 0; i <= 24; i++) pts.push(new T.Vector2(Math.max(0.05, rayon(profil, i / 24)), i / 24 - 0.5));
      pts.push(new T.Vector2(0.02, 0.5));
      galbes.set(profil, new T.LatheGeometry(pts, 28));
    }
    return galbes.get(profil);
  };
  const SPHERE = new T.SphereGeometry(1, 26, 18), BOITE = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 26);
  const tores = new Map();
  const HAUT = new T.Vector3(0, 1, 0), v = new T.Vector3(), u = new T.Vector3();
  // pose une forme de hauteur 1 entre A et B
  function tendre(mesh, A, B, sx = 1, sz = 1) {
    v.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const len = v.length() || 0.001;
    mesh.position.set((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2);
    u.copy(v).divideScalar(len);
    if (Math.abs(u.z) < 1e-4) mesh.rotation.set(0, 0, Math.atan2(u.y, u.x) - Math.PI / 2); else mesh.quaternion.setFromUnitVectors(HAUT, u);
    mesh.scale.set(sx, len, sz);
  }

  const m = {
    membre(A, B, profil, couleur, { ech } = {}) {
      const mesh = prendre(profil, () => new T.Mesh(galbe(profil)));
      mesh.material = matiere(couleur);
      tendre(mesh, A, B, ech ? ech[0] : 1, ech ? ech[1] : 1);
    },
    boule(C, r, couleur, biais, plat = false) {
      const mesh = prendre('boule', () => new T.Mesh(SPHERE));
      mesh.material = matiere(couleur, plat);
      mesh.position.set(C[0], C[1], C[2]); mesh.scale.setScalar(r);
    },
    pave(Cn, U, hl, V, ht, hd, couleur) {
      const mesh = prendre('pave', () => new T.Mesh(BOITE));
      mesh.material = matiere(couleur);
      mesh.position.set(Cn[0], Cn[1], Cn[2]); mesh.rotation.set(0, 0, Math.atan2(U[1], U[0])); mesh.scale.set(hl * 2, ht * 2, hd * 2);
    },
    disque(Cn, axe, r, ep, couleur, bord) {
      const tourner = (mesh) => { if (axe === AZ) mesh.rotation.set(Math.PI / 2, 0, 0); else mesh.rotation.set(0, 0, Math.PI / 2); };
      const mesh = prendre('disque', () => new T.Mesh(CYL));
      mesh.material = matiere(couleur);
      mesh.position.set(Cn[0], Cn[1], Cn[2]); tourner(mesh); mesh.scale.set(r, ep, r);
      if (bord) {
        const c = prendre('disque', () => new T.Mesh(CYL));
        c.material = matiere(bord);
        c.position.set(Cn[0], Cn[1], Cn[2]); tourner(c); c.scale.set(r + 0.25, ep * 0.3, r + 0.25);
      }
    },
    trait(A, B, couleur, larg) {
      const mesh = prendre('trait', () => new T.Mesh(CYL));
      mesh.material = matiere(couleur, true);
      tendre(mesh, A, B, larg / 2, larg / 2);
    },
    anneau(C, r, couleur, larg) {
      const cle2 = `tore${r}`;
      if (!tores.has(cle2)) tores.set(cle2, new T.TorusGeometry(r, larg / 2, 10, 36));
      const mesh = prendre(cle2, () => new T.Mesh(tores.get(cle2)));
      mesh.material = matiere(couleur);
      mesh.position.set(C[0], C[1], C[2]);
    },
  };

  // Dessine le mouvement dans le canevas 2D donné (carré de « cote » pixels), sous l'angle « lacet ».
  function rendre(ctx, cote, anim, p, sexe, lacet) {
    for (const r of reserves.values()) { for (let i = 0; i < r.n; i++) r.liste[i].visible = false; r.n = 0; }
    const { surTapis } = composer(m, anim, p, sexe);
    sol.position.y = surTapis ? -5.6 : -0.3;
    const psi = lacet ?? reglages(anim).vue;
    viser(psi);
    // la lumière suit l'œil, d'en haut à gauche : le personnage reste bien éclairé quand on tourne autour
    cle.position.set(cible.x + Math.sin(psi - 0.7) * 150, cible.y + 190, cible.z + Math.cos(psi - 0.7) * 150);
    const voulue = cote > 420 ? 768 : 384;
    if (voulue !== taille) { taille = voulue; moteur.setSize(taille, taille, false); }
    moteur.render(scene, cam);
    ctx.clearRect(0, 0, cote, cote);
    ctx.drawImage(canvas, 0, 0, cote, cote);
  }

  // si le navigateur retire la 3D en cours de route, on le signale
  const perdue = (f) => canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); f(); });

  return { rendre, perdue };
}
