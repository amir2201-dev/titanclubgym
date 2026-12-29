// Scène 3D des aperçus d'exercices (three.js).
// Une seule scène et un seul moteur de rendu pour toute la page : chaque aperçu demande son image,
// puis elle est copiée dans son propre petit canevas. Cela évite d'ouvrir un contexte 3D par aperçu.
// Le squelette vient de lib/figure.mjs (hanches, épaules, coudes, genoux, mains, pieds) ; ici on l'habille.

import { LEN, SOL, dessiner } from './figure.mjs';

const TAILLE = 512; // taille de rendu, en pixels
let promesse = null;

export function chargerScene() {
  if (!promesse) promesse = construire().catch((e) => { promesse = null; throw e; });
  return promesse;
}

// Deux gabarits : H (homme) et F (femme). Mesures dans l'unité du squelette (le personnage fait environ 100 de haut).
// Les profils sont des listes [position le long du membre (0 → 1), rayon] : ils donnent le galbe des muscles.
const GABARITS = {
  H: {
    ep: 10.8, han: 4.9,
    torse: [[0, 5.5], [0.18, 5.0], [0.38, 4.7], [0.6, 6.2], [0.78, 7.3], [0.92, 6.5], [1, 3.7]], torseEch: [0.8, 1.42], coupe: 0,
    bassin: [5.4, 4.9, 7.7], delto: 4.7,
    bras: [[0, 3.8], [0.4, 4.4], [1, 3.0]], avant: [[0, 3.1], [0.3, 3.6], [1, 2.1]], main: 1.08,
    cuisse: [[0, 5.3], [0.3, 5.9], [0.75, 4.3], [1, 3.7]], tibia: [[0, 3.6], [0.25, 4.4], [0.6, 3.1], [1, 2.3]], genou: 3.7,
    cou: [[0, 3.6], [1, 2.7]], tete: 1, short: true,
    buste: { r: 3.6, av: 1.5, z: 3.5, t: 0.71, ech: [0.5, 0.82, 1.12] }, // pectoraux
    haut: 0x2bd66b, bas: 0x33407a, chaussure: 0xff6f61, tibiaMat: 'peau', peau: 0xffcfa5, cheveux: 0x1b2140, queue: false,
  },
  F: {
    ep: 7.7, han: 5.4,
    torse: [[0, 6.0], [0.15, 5.6], [0.4, 3.9], [0.62, 4.9], [0.76, 5.3], [0.92, 4.7], [1, 2.6]], torseEch: [0.84, 1.34], coupe: 0.36,
    bassin: [5.5, 5.0, 8.6], delto: 2.9,
    bras: [[0, 2.5], [0.4, 2.65], [1, 2.0]], avant: [[0, 2.1], [0.3, 2.25], [1, 1.5]], main: 0.86,
    cuisse: [[0, 5.2], [0.3, 5.3], [0.75, 3.8], [1, 3.2]], tibia: [[0, 3.1], [0.25, 3.6], [0.6, 2.7], [1, 1.9]], genou: 3.2,
    cou: [[0, 2.3], [1, 1.9]], tete: 0.95, short: false,
    buste: { r: 2.35, av: 2.25, z: 2.45, t: 0.69, ech: [1, 0.92, 1.05] },
    haut: 0xff6f61, bas: 0x33407a, chaussure: 0x2bd66b, tibiaMat: 'bas', peau: 0xffd9ba, cheveux: 0x1b2140, queue: true,
  },
};

async function construire() {
  const T = await import('three');
  const canvas = document.createElement('canvas');
  const moteur = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  moteur.setPixelRatio(1);
  moteur.setSize(TAILLE, TAILLE, false);
  moteur.outputColorSpace = T.SRGBColorSpace;
  moteur.shadowMap.enabled = true;
  moteur.shadowMap.type = T.PCFSoftShadowMap;
  moteur.setClearColor(0x000000, 0);

  const scene = new T.Scene();
  // caméra sans perspective, légèrement au-dessus ; l'angle autour du personnage se choisit à chaque image
  const cam = new T.OrthographicCamera(-57, 57, 57, -57, 1, 800);
  const tangage = 0.17, D = 320, cible = new T.Vector3(2, 49, 0);
  const viser = (lacet) => {
    cam.position.set(cible.x + Math.sin(lacet) * Math.cos(tangage) * D, cible.y + Math.sin(tangage) * D, cible.z + Math.cos(lacet) * Math.cos(tangage) * D);
    cam.lookAt(cible);
  };

  scene.add(new T.AmbientLight(0xffffff, 1.55));
  const cle = new T.DirectionalLight(0xffffff, 1.9); cle.position.set(110, 190, 120); scene.add(cle);
  cle.castShadow = true; cle.shadow.mapSize.set(1024, 1024); cle.shadow.bias = -0.0008; cle.shadow.normalBias = 0.6;
  Object.assign(cle.shadow.camera, { left: -85, right: 85, top: 120, bottom: -30, near: 10, far: 520 });

  // deux tons seulement (ombre, lumière) : c'est ce qui donne l'aspect dessin à plat
  const tons = new T.DataTexture(new Uint8Array([168, 168, 168, 255, 255, 255, 255, 255]), 2, 1, T.RGBAFormat);
  tons.minFilter = T.NearestFilter; tons.magFilter = T.NearestFilter; tons.needsUpdate = true;
  const mat = (c) => new T.MeshToonMaterial({ color: c, gradientMap: tons });
  const M = {
    semelle: mat(0xffffff), metal: mat(0xc3c9d4), coussin: mat(0x4a5378), disque: mat(0x2a3154), vert: mat(0x2bd66b),
    cable: mat(0x9aa0b4), tapis: mat(0x3a4266), bande: mat(0x262c4a), oeil: mat(0x1b2140),
  };

  // sol : un disque sombre avec un liseré vert ; il reçoit l'ombre portée du personnage et du matériel
  const sol = new T.Group(); scene.add(sol);
  const disque = new T.Mesh(new T.CircleGeometry(54, 56), new T.MeshBasicMaterial({ color: 0x1d2a3f, transparent: true, opacity: 0.9 }));
  disque.rotation.x = -Math.PI / 2; sol.add(disque);
  const lisere = new T.Mesh(new T.RingGeometry(52.6, 54, 72), new T.MeshBasicMaterial({ color: 0x3dff86, transparent: true, opacity: 0.4 }));
  lisere.rotation.x = -Math.PI / 2; lisere.position.y = 0.05; sol.add(lisere);
  const ombre = new T.Mesh(new T.CircleGeometry(54, 40), new T.ShadowMaterial({ opacity: 0.34 }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.1; ombre.receiveShadow = true; sol.add(ombre);

  // ----- outils de placement -----
  const HAUT = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3();
  const P = (p, z = 0) => new T.Vector3(p[0] - 60, SOL - p[1], z); // repère du squelette → repère 3D
  // pose une forme de hauteur 1 entre A et B
  function entre(m, A, B, sx = 1, sz = 1) {
    v1.subVectors(B, A);
    const len = v1.length() || 0.001;
    m.position.copy(A).addScaledVector(v1, 0.5);
    v2.copy(v1).divideScalar(len);
    if (Math.abs(v2.z) < 1e-4) { m.quaternion.identity(); m.rotation.set(0, 0, Math.atan2(v2.y, v2.x) - Math.PI / 2); } else m.quaternion.setFromUnitVectors(HAUT, v2);
    m.scale.set(sx, len, sz);
    m.visible = true;
  }
  const ombres = (o) => { o.traverse((x) => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };
  const cyl = (rBas, rHaut, matiere) => new T.Mesh(new T.CylinderGeometry(rHaut, rBas, 1, 18), matiere);
  const boule = (r, matiere) => new T.Mesh(new T.SphereGeometry(r, 26, 18), matiere);
  // forme galbée : on fait tourner un profil lissé autour de l'axe. t0 → t1 permet de n'en prendre qu'un tronçon.
  function galbe(profil, matiere, t0 = 0, t1 = 1) {
    const courbe = new T.SplineCurve(profil.map(([t, r]) => new T.Vector2(t, r)));
    const pts = [];
    for (let i = 0; i <= 26; i++) { const t = t0 + ((t1 - t0) * i) / 26; pts.push(new T.Vector2(Math.max(0.05, courbe.getPoint(t).y), i / 26 - 0.5)); }
    return new T.Mesh(new T.LatheGeometry(pts, 30), matiere);
  }

  // ----- personnages -----
  function creerPersonnage(g) {
    const grp = new T.Group(); scene.add(grp);
    const m = { peau: mat(g.peau), haut: mat(g.haut), bas: mat(g.bas), cheveux: mat(g.cheveux), chaussure: mat(g.chaussure) };
    const add = (o) => { grp.add(o); return o; };
    const p = {
      bassin: add(boule(1, m.bas)),
      // buste en deux tronçons : la partie basse peut être une taille haute (legging), la partie haute le débardeur
      torseBas: g.coupe ? add(galbe(g.torse, m.bas, 0, g.coupe)) : null,
      torseHaut: add(galbe(g.torse, m.haut, g.coupe, 1)),
      buste: [1, -1].map(() => add(boule(g.buste.r, m.haut))),
      cou: add(galbe(g.cou, m.peau)),
      tete: add(new T.Group()),
      cotes: [1, -1].map((s) => ({
        s,
        delto: add(boule(g.delto, m.peau)), bras: add(galbe(g.bras, m.peau)), coude: add(boule(g.bras[2][1] * 1.02, m.peau)),
        avant: add(galbe(g.avant, m.peau)), main: add(boule(1, m.peau)),
        cuisse: add(galbe(g.cuisse, g.short ? m.peau : m.bas)), short: g.short ? add(galbe(g.cuisse.map(([t, r]) => [t, r * 1.12 + 0.2]), m.bas, 0, 0.3)) : null,
        genou: add(boule(g.genou, g.short ? m.peau : m.bas)),
        tibia: add(galbe(g.tibia, m[g.tibiaMat])), pied: add(new T.Group()),
      })),
    };
    // tête : crâne, mâchoire, oreilles, nez, yeux, cheveux
    p.tete.scale.setScalar(g.tete);
    const crane = boule(6.2, m.peau); crane.scale.set(0.94, 1.06, 0.9); p.tete.add(crane);
    const machoire = boule(4.7, m.peau); machoire.scale.set(0.95, 0.95, 0.86); machoire.position.set(1.1, -3.1, 0); p.tete.add(machoire);
    for (const s of [1, -1]) {
      const oreille = boule(1.3, m.peau); oreille.scale.set(0.6, 1, 0.5); oreille.position.set(-0.4, -0.6, s * 5.55); p.tete.add(oreille);
      const oeil = boule(0.66, M.oeil); oeil.position.set(5.25, 0.7, s * 2.25); p.tete.add(oeil);
      const sourcil = new T.Mesh(new T.BoxGeometry(0.5, 0.42, 2.0), m.cheveux); sourcil.position.set(5.45, 2.0, s * 2.3); p.tete.add(sourcil);
    }
    const nez = boule(1.0, m.peau); nez.scale.set(1.1, 1.3, 0.8); nez.position.set(6.0, -1.1, 0); p.tete.add(nez);
    const calotte = new T.Mesh(new T.SphereGeometry(6.65, 28, 18, 0, Math.PI * 2, 0, g.queue ? 1.85 : 1.6), m.cheveux);
    calotte.rotation.z = g.queue ? 0.66 : 0.5; calotte.scale.set(0.97, 1.08, 0.95); p.tete.add(calotte);
    if (g.queue) {
      const noeud = boule(2.6, m.cheveux); noeud.position.set(-6.1, 2.4, 0); p.tete.add(noeud);
      const queue = galbe([[0, 1.0], [0.25, 2.3], [0.7, 1.9], [1, 0.6]], m.cheveux); queue.position.set(-8.0, -4.4, 0); queue.scale.set(1, 13, 1); queue.rotation.z = Math.PI - 0.2; p.tete.add(queue);
    }
    // chaussures : dessus arrondi, semelle verte
    for (const c of p.cotes) {
      const dessus = boule(1, m.chaussure); dessus.scale.set(5.1, 2.1, 2.5); dessus.position.set(2.9, 2.0, 0); c.pied.add(dessus);
      const talon = boule(1, m.chaussure); talon.scale.set(2.4, 2.4, 2.3); talon.position.set(-0.6, 2.4, 0); c.pied.add(talon);
      const semelle = new T.Mesh(new T.BoxGeometry(10.2, 0.95, 4.5), M.semelle); semelle.position.set(2.7, 0.48, 0); c.pied.add(semelle);
    }
    ombres(grp);
    return { grp, p, g };
  }
  const persos = { H: creerPersonnage(GABARITS.H), F: creerPersonnage(GABARITS.F) };

  function poser({ p, g }, d) {
    const J = d.joints;
    const hip = P(J.hip), sh = P(J.sh), tete = P(d.tete);
    const axe = v1.subVectors(sh, hip).clone().normalize();
    const devant = new T.Vector3(axe.y, -axe.x, 0); // côté poitrine
    const L = LEN.torso + 1.5, base = hip.clone().addScaledVector(axe, -1);
    const le = (t) => base.clone().addScaledVector(axe, L * t);
    const angle = Math.atan2(axe.y, axe.x) - Math.PI / 2;
    p.bassin.position.copy(hip); p.bassin.rotation.set(0, 0, angle); p.bassin.scale.set(g.bassin[0], g.bassin[1], g.bassin[2]);
    if (p.torseBas) entre(p.torseBas, le(0), le(g.coupe), g.torseEch[0], g.torseEch[1]);
    entre(p.torseHaut, le(g.coupe), le(1), g.torseEch[0], g.torseEch[1]);
    p.buste.forEach((b, i) => {
      b.position.copy(le(g.buste.t)).addScaledVector(devant, g.buste.av); b.position.z = (i ? -1 : 1) * g.buste.z;
      b.rotation.set(0, 0, angle); b.scale.set(...g.buste.ech);
    });
    const dt = v2.subVectors(tete, sh).clone().normalize();
    entre(p.cou, sh.clone().addScaledVector(dt, -1), sh.clone().addScaledVector(dt, 6.5));
    p.tete.position.copy(tete); p.tete.rotation.set(0, 0, Math.atan2(dt.y, dt.x) - Math.PI / 2);

    const mains = [];
    for (const c of p.cotes) {
      const pres = c.s === 1;
      const E = P(J.sh, c.s * g.ep);
      const h3 = pres ? d.hn3 : d.hf3;
      const H = h3 ? P(h3, h3[2]) : P(pres ? J.hn : J.hf, c.s * g.ep);
      const C = h3 ? E.clone().lerp(H, 0.5).add(new T.Vector3(0, -1.8, 0)) : P(pres ? J.coudeN : J.coudeF, c.s * (g.ep + 0.6));
      c.delto.position.copy(E); c.delto.scale.set(1, 1.08, 1);
      entre(c.bras, E, C); c.coude.position.copy(C);
      const av = H.clone().sub(C).normalize();
      entre(c.avant, C, H.clone().addScaledVector(av, -1.6));
      // la main prolonge l'avant-bras
      c.main.position.copy(H).addScaledVector(av, 0.6);
      if (Math.abs(av.z) < 1e-4) { c.main.quaternion.identity(); c.main.rotation.set(0, 0, Math.atan2(av.y, av.x) - Math.PI / 2); } else c.main.quaternion.setFromUnitVectors(HAUT, av);
      c.main.scale.set(1.45 * g.main, 2.7 * g.main, 2.1 * g.main);
      mains.push(H);

      const A = P(J.hip, c.s * g.han);
      const G = P(pres ? J.genouN : J.genouF, c.s * g.han * 1.04);
      const F = P(pres ? J.fn : J.ff, c.s * g.han);
      entre(c.cuisse, A, G); c.genou.position.copy(G);
      if (c.short) entre(c.short, A.clone().lerp(G, -0.04), A.clone().lerp(G, 0.5));
      // le pied pointe à angle droit du tibia : à plat debout, orteils au sol en planche
      const tib = F.clone().sub(G).normalize();
      entre(c.tibia, G, F.clone().addScaledVector(tib, -2.4));
      c.pied.position.copy(F); c.pied.rotation.set(0, 0, Math.atan2(tib.x, -tib.y));
    }
    return { mains, hip };
  }

  // ----- matériel : des réserves de formes réutilisées à chaque image -----
  const reserves = {};
  function prendre(type, creer) {
    const r = (reserves[type] ||= { liste: [], n: 0 });
    if (r.n === r.liste.length) { const o = ombres(creer()); scene.add(o); r.liste.push(o); }
    const o = r.liste[r.n++]; o.visible = true; return o;
  }
  const couche = (m) => { m.rotation.set(Math.PI / 2, 0, 0); return m; }; // cylindre couché, dans l'axe gauche-droite

  function barreChargee() {
    const g = new T.Group();
    g.add(couche(new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 62, 12), M.metal)));
    for (const s of [1, -1]) {
      const d1 = couche(new T.Mesh(new T.CylinderGeometry(6.8, 6.8, 2.4, 28), M.disque)); d1.position.z = s * 22; g.add(d1);
      const cerc = couche(new T.Mesh(new T.CylinderGeometry(7.0, 7.0, 0.7, 28), M.vert)); cerc.position.z = s * 22; g.add(cerc);
      const d2 = couche(new T.Mesh(new T.CylinderGeometry(5.2, 5.2, 2.0, 24), M.disque)); d2.position.z = s * 24.6; g.add(d2);
    }
    return g;
  }
  function haltere() {
    const g = new T.Group();
    const manche = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 7, 10), M.metal); manche.rotation.z = Math.PI / 2; g.add(manche);
    for (const s of [1, -1]) { const t = new T.Mesh(new T.CylinderGeometry(2.5, 2.5, 2.6, 16), M.disque); t.rotation.z = Math.PI / 2; t.position.x = s * 3.6; g.add(t); }
    return g;
  }
  function tapisDeCourse() {
    const g = new T.Group();
    const socle = new T.Mesh(new T.BoxGeometry(78, 5.4, 30), M.tapis); socle.position.set(4, -2.7, 0); g.add(socle);
    const bande = new T.Mesh(new T.BoxGeometry(70, 0.5, 21), M.bande); bande.position.set(2, 0.05, 0); g.add(bande);
    for (const s of [1, -1]) {
      const filet = new T.Mesh(new T.BoxGeometry(78, 1.0, 0.7), M.vert); filet.position.set(4, -0.9, s * 15.1); g.add(filet);
      const montant = cyl(1.3, 1.3, M.metal); g.add(montant); entre(montant, new T.Vector3(33, -1, s * 13), new T.Vector3(40, 50, s * 13));
      const rampe = cyl(1.1, 1.1, M.metal); g.add(rampe); entre(rampe, new T.Vector3(40, 46, s * 13), new T.Vector3(20, 42, s * 13));
    }
    const console = new T.Mesh(new T.BoxGeometry(3.4, 11, 29), M.coussin); console.position.set(40.5, 53, 0); console.rotation.z = -0.3; g.add(console);
    const ecran = new T.Mesh(new T.BoxGeometry(0.5, 6.5, 16), M.vert); ecran.position.set(38.4, 53.6, 0); ecran.rotation.z = -0.3; g.add(ecran);
    return g;
  }
  function barreFixe() {
    const g = new T.Group();
    g.add(couche(new T.Mesh(new T.CylinderGeometry(1.0, 1.0, 50, 12), M.metal)));
    for (const s of [1, -1]) { const m = cyl(1.4, 1.4, M.metal); g.add(m); entre(m, new T.Vector3(0, 0, s * 25), new T.Vector3(0, -100, s * 25)); }
    return g;
  }

  function equiper(d, perso, mains) {
    for (const k in reserves) { const r = reserves[k]; for (let i = 0; i < r.n; i++) r.liste[i].visible = false; r.n = 0; }
    let surTapis = false;
    for (const a of d.materiel) {
      switch (a.k) {
        case 'dalle': { const m = prendre('dalle', () => new T.Mesh(new T.BoxGeometry(1, 1, 1), M.coussin)); entre(m, P(a.a), P(a.b), 3.2, a.larg); break; }
        case 'tube': for (const z of a.zs) entre(prendre('tube', () => cyl(1.15, 1.15, M.metal)), P(a.a, z), P(a.b, z)); break;
        case 'cable': entre(prendre('cable', () => cyl(0.5, 0.5, M.cable)), P(a.a), P(a.b)); break;
        case 'cable3': entre(prendre('cable', () => cyl(0.5, 0.5, M.cable)), P(a.a, a.a[2]), a.b === 'hn' ? mains[0] : mains[1]); break;
        case 'barre': prendre('barre', barreChargee).position.copy(P(a.c)); break;
        case 'halt': for (const h of mains) prendre('halt', haltere).position.copy(h); break;
        case 'poignee': { const m = prendre('poignee', () => couche(new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 1, 10), M.metal))); m.position.copy(P(a.c)); m.scale.set(1, perso.g.ep * 2 + 9, 1); break; }
        case 'roue': { const m = prendre('roue' + a.r, () => new T.Mesh(new T.TorusGeometry(a.r, 1.25, 10, 32), a.r > 6 ? M.disque : M.metal)); m.position.copy(P(a.c)); break; }
        case 'boule': { const m = prendre('rouleau', () => couche(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 16), M.coussin))); m.position.copy(P(a.c)); m.scale.set(a.r, perso.g.han * 2 + 9, a.r); break; }
        case 'fixe': prendre('fixe', barreFixe).position.copy(P(a.c)); break;
        case 'tapis': prendre('tapis', tapisDeCourse); surTapis = true; break;
        default: break;
      }
    }
    return surTapis;
  }

  // Dessine le mouvement « anim » à la phase p pour le profil « sexe » (H ou F) dans le canevas 2D donné.
  // sansSol : le disque du sol n'est pas dessiné (il est alors tracé par la page, ce qui allège les images enregistrées)
  function rendre(ctx, anim, p, sexe, lacet = 0.56, sansSol = false) {
    viser(lacet);
    disque.visible = lisere.visible = !sansSol;
    const perso = persos[sexe] || persos.H;
    persos.H.grp.visible = perso === persos.H;
    persos.F.grp.visible = perso === persos.F;
    const d = dessiner(anim, p);
    const { mains } = poser(perso, d);
    const surTapis = equiper(d, perso, mains);
    sol.position.y = surTapis ? -5.6 : -0.3;
    moteur.render(scene, cam);
    const c = ctx.canvas;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(canvas, 0, 0, c.width, c.height);
  }

  return { rendre };
}
