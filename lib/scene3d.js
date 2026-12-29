// Scène 3D des aperçus d'exercices (three.js).
// Une seule scène et un seul moteur de rendu pour toute la page : chaque aperçu demande son image,
// puis elle est copiée dans son propre petit canevas. Cela évite d'ouvrir un contexte 3D par aperçu.
// Le squelette vient de lib/figure.mjs (hanches, épaules, coudes, genoux, mains, pieds) ; ici on l'habille.

import { LEN, SOL, dessiner } from './figure.mjs';

const TAILLE = 384; // taille de rendu, en pixels
let promesse = null;

export function chargerScene() {
  if (!promesse) promesse = construire().catch((e) => { promesse = null; throw e; });
  return promesse;
}

// Deux gabarits : H (homme) et F (femme). Mesures dans l'unité du squelette (le personnage fait environ 100 de haut).
const GABARITS = {
  H: {
    ep: 9.6, han: 4.7, // demi-largeur des épaules et des hanches
    torseBas: [5.3, 4.9, 0.86, 1.22], torseHaut: [4.9, 6.3, 0.92, 1.42], // [rayon bas, rayon haut, profondeur, largeur]
    bassin: [5.2, 4.6, 7.4], epaule: 3.3,
    bras: [3.4, 2.8], avant: [2.7, 2.1], main: 2.6,
    cuisse: [4.9, 3.6], tibia: [3.6, 2.3], genou: 3.5,
    haut: 0x2bd66b, torseBasMat: 'haut', cuisseMat: 'bas', tibiaMat: 'peau', peau: 0xc98f63, cheveux: 0x1a1512, queue: false,
  },
  F: {
    ep: 7.6, han: 5.3,
    torseBas: [5.5, 3.9, 0.84, 1.32], torseHaut: [3.9, 5.1, 0.98, 1.36],
    bassin: [5.3, 4.8, 8.4], epaule: 2.6,
    bras: [2.6, 2.1], avant: [2.1, 1.6], main: 2.1,
    cuisse: [5.0, 3.3], tibia: [3.2, 2.0], genou: 3.2,
    haut: 0x3dff86, torseBasMat: 'haut', cuisseMat: 'bas', tibiaMat: 'bas', peau: 0xd9a47a, cheveux: 0x24160f, queue: true,
  },
};

async function construire() {
  const T = await import('three');
  const canvas = document.createElement('canvas');
  const moteur = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  moteur.setPixelRatio(1);
  moteur.setSize(TAILLE, TAILLE, false);
  moteur.outputColorSpace = T.SRGBColorSpace;
  moteur.setClearColor(0x000000, 0);

  const scene = new T.Scene();
  // caméra sans perspective, de trois quarts face, légèrement au-dessus
  const cam = new T.OrthographicCamera(-57, 57, 57, -57, 1, 800);
  const lacet = 0.56, tangage = 0.17, D = 320, cible = new T.Vector3(2, 49, 0);
  cam.position.set(cible.x + Math.sin(lacet) * Math.cos(tangage) * D, cible.y + Math.sin(tangage) * D, cible.z + Math.cos(lacet) * Math.cos(tangage) * D);
  cam.lookAt(cible);

  scene.add(new T.HemisphereLight(0xffffff, 0x1c2a22, 1.35));
  const cle = new T.DirectionalLight(0xffffff, 2.3); cle.position.set(60, 170, 150); scene.add(cle);
  const contre = new T.DirectionalLight(0x3dff86, 1.5); contre.position.set(-140, 60, -110); scene.add(contre);

  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.02, ...o });
  const M = {
    bas: mat(0x161817, { roughness: 0.8 }), chaussure: mat(0xf2f2f2, { roughness: 0.5 }), semelle: mat(0x2bd66b),
    metal: mat(0x9aa1a6, { roughness: 0.35, metalness: 0.75 }), coussin: mat(0x232625, { roughness: 0.9 }),
    disque: mat(0x141414, { roughness: 0.55 }), vert: mat(0x2bd66b, { roughness: 0.5 }), cable: mat(0x55595c, { roughness: 0.6 }),
    tapis: mat(0x1b1d1c, { roughness: 0.85 }), bande: mat(0x2c302e, { roughness: 0.95 }), oeil: mat(0x1a1a1a),
  };

  // sol : un disque sombre avec un liseré vert, et une ombre douce sous le personnage
  const sol = new T.Group(); scene.add(sol);
  const disque = new T.Mesh(new T.CircleGeometry(54, 56), new T.MeshBasicMaterial({ color: 0x0f1311, transparent: true, opacity: 0.92 }));
  disque.rotation.x = -Math.PI / 2; sol.add(disque);
  const lisere = new T.Mesh(new T.RingGeometry(52.6, 54, 72), new T.MeshBasicMaterial({ color: 0x3dff86, transparent: true, opacity: 0.4 }));
  lisere.rotation.x = -Math.PI / 2; lisere.position.y = 0.05; sol.add(lisere);
  const ombre = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
  ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.12; scene.add(ombre);

  // ----- outils de placement -----
  const HAUT = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3();
  const P = (p, z = 0) => new T.Vector3(p[0] - 60, SOL - p[1], z); // repère du squelette → repère 3D
  // pose un cylindre (ou une boîte) de hauteur 1 entre A et B
  function entre(m, A, B, sx = 1, sz = 1) {
    v1.subVectors(B, A);
    const len = v1.length() || 0.001;
    m.position.copy(A).addScaledVector(v1, 0.5);
    v2.copy(v1).divideScalar(len);
    if (Math.abs(v2.z) < 1e-4) { m.quaternion.identity(); m.rotation.set(0, 0, Math.atan2(v2.y, v2.x) - Math.PI / 2); } else m.quaternion.setFromUnitVectors(HAUT, v2);
    m.scale.set(sx, len, sz);
    m.visible = true;
  }
  const cyl = (rBas, rHaut, matiere) => new T.Mesh(new T.CylinderGeometry(rHaut, rBas, 1, 18), matiere);
  const boule = (r, matiere) => new T.Mesh(new T.SphereGeometry(r, 22, 16), matiere);

  // ----- personnages -----
  function creerPersonnage(g) {
    const grp = new T.Group(); scene.add(grp);
    const m = { peau: mat(g.peau, { roughness: 0.7 }), haut: mat(g.haut, { roughness: 0.55 }), bas: M.bas, cheveux: mat(g.cheveux, { roughness: 0.85 }) };
    const add = (o) => { grp.add(o); return o; };
    const p = {
      bassin: add(boule(1, m.bas)),
      torseBas: add(cyl(g.torseBas[0], g.torseBas[1], m[g.torseBasMat])),
      torseHaut: add(cyl(g.torseHaut[0], g.torseHaut[1], m.haut)),
      cou: add(cyl(2.3, 2.1, m.peau)),
      tete: add(new T.Group()),
      cotes: [1, -1].map((s) => ({
        s,
        epaule: add(boule(g.epaule, m.peau)), bras: add(cyl(g.bras[0], g.bras[1], m.peau)), coude: add(boule(g.bras[1], m.peau)),
        avant: add(cyl(g.avant[0], g.avant[1], m.peau)), main: add(boule(g.main, m.peau)),
        cuisse: add(cyl(g.cuisse[0], g.cuisse[1], m[g.cuisseMat])), genou: add(boule(g.genou, m[g.cuisseMat])),
        tibia: add(cyl(g.tibia[0], g.tibia[1], m[g.tibiaMat])), pied: add(new T.Group()),
      })),
    };
    // tête : crâne, cheveux, nez et yeux (visibles surtout sur le grand aperçu)
    const crane = boule(6.2, m.peau); crane.scale.set(0.95, 1.08, 0.92); p.tete.add(crane);
    const calotte = new T.Mesh(new T.SphereGeometry(6.6, 24, 16, 0, Math.PI * 2, 0, 1.72), m.cheveux);
    calotte.rotation.z = 0.62; calotte.scale.set(0.97, 1.08, 0.95); p.tete.add(calotte);
    const nez = boule(1.05, m.peau); nez.position.set(5.9, -0.8, 0); p.tete.add(nez);
    for (const s of [1, -1]) { const o = boule(0.62, M.oeil); o.position.set(5.2, 1.0, s * 2.3); p.tete.add(o); }
    if (g.queue) {
      const noeud = boule(2.7, m.cheveux); noeud.position.set(-6.0, 2.6, 0); p.tete.add(noeud);
      const queue = cyl(2.3, 0.9, m.cheveux); queue.position.set(-7.6, -3.6, 0); queue.scale.set(1, 12, 1); queue.rotation.z = -0.22; p.tete.add(queue);
    }
    // chaussures
    for (const c of p.cotes) {
      const dessus = boule(1, M.chaussure); dessus.scale.set(5.0, 2.0, 2.4); dessus.position.set(2.9, 1.9, 0); c.pied.add(dessus);
      const semelle = new T.Mesh(new T.BoxGeometry(9.6, 0.9, 4.2), M.semelle); semelle.position.set(2.9, 0.45, 0); c.pied.add(semelle);
    }
    return { grp, p, g };
  }
  const persos = { H: creerPersonnage(GABARITS.H), F: creerPersonnage(GABARITS.F) };

  function poser({ p, g }, d) {
    const J = d.joints;
    const hip = P(J.hip), sh = P(J.sh), tete = P(d.tete);
    const axe = v1.subVectors(sh, hip).clone().normalize();
    const milieu = hip.clone().addScaledVector(axe, LEN.torso * 0.46);
    const angle = Math.atan2(axe.y, axe.x) - Math.PI / 2;
    p.bassin.position.copy(hip); p.bassin.rotation.set(0, 0, angle); p.bassin.scale.set(g.bassin[0], g.bassin[1], g.bassin[2]);
    entre(p.torseBas, hip.clone().addScaledVector(axe, -1), milieu.clone().addScaledVector(axe, 1), g.torseBas[2], g.torseBas[3]);
    entre(p.torseHaut, milieu, sh.clone().addScaledVector(axe, 1.5), g.torseHaut[2], g.torseHaut[3]);
    const dt = v2.subVectors(tete, sh).clone().normalize();
    entre(p.cou, sh, sh.clone().addScaledVector(dt, 6));
    p.tete.position.copy(tete); p.tete.rotation.set(0, 0, Math.atan2(dt.y, dt.x) - Math.PI / 2);

    const mains = [];
    for (const c of p.cotes) {
      const pres = c.s === 1;
      const E = P(J.sh, c.s * g.ep);
      const h3 = pres ? d.hn3 : d.hf3;
      const H = h3 ? P(h3, h3[2]) : P(pres ? J.hn : J.hf, c.s * g.ep);
      const C = h3 ? E.clone().lerp(H, 0.5).add(new T.Vector3(0, -1.8, 0)) : P(pres ? J.coudeN : J.coudeF, c.s * (g.ep + 0.6));
      c.epaule.position.copy(E);
      entre(c.bras, E, C); c.coude.position.copy(C); entre(c.avant, C, H);
      c.main.position.copy(H); c.main.scale.set(1, 1.15, 0.85);
      mains.push(H);

      const A = P(J.hip, c.s * g.han);
      const G = P(pres ? J.genouN : J.genouF, c.s * g.han * 1.04);
      const F = P(pres ? J.fn : J.ff, c.s * g.han);
      entre(c.cuisse, A, G); c.genou.position.copy(G);
      // le pied pointe à angle droit du tibia : à plat debout, orteils au sol en planche
      const tib = F.clone().sub(G).normalize();
      const cheville = F.clone().addScaledVector(tib, -2.2);
      entre(c.tibia, G, cheville);
      c.pied.position.copy(F); c.pied.rotation.set(0, 0, Math.atan2(tib.x, -tib.y));
    }
    return { mains, hip };
  }

  // ----- matériel : des réserves de formes réutilisées à chaque image -----
  const reserves = {};
  function prendre(type, creer) {
    const r = (reserves[type] ||= { liste: [], n: 0 });
    if (r.n === r.liste.length) { const o = creer(); scene.add(o); r.liste.push(o); }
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
  function rendre(ctx, anim, p, sexe) {
    const perso = persos[sexe] || persos.H;
    persos.H.grp.visible = perso === persos.H;
    persos.F.grp.visible = perso === persos.F;
    const d = dessiner(anim, p);
    const { mains, hip } = poser(perso, d);
    const surTapis = equiper(d, perso, mains);
    sol.position.y = surTapis ? -5.6 : -0.3;
    ombre.visible = !surTapis;
    const hauteur = Math.max(0, hip.y);
    ombre.position.x = hip.x; ombre.scale.set(15 + hauteur * 0.16, 9 + hauteur * 0.05, 1);
    moteur.render(scene, cam);
    const c = ctx.canvas;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(canvas, 0, 0, c.width, c.height);
  }

  return { rendre };
}
