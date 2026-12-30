// Les personnages des aperçus d'exercices.
// « composer » décrit la scène à un instant donné : le corps habillé et le matériel, sous forme de pièces simples
// (membre galbé, boule, pavé, disque, trait, anneau). Deux moteurs savent dessiner ces pièces :
//   - « peindre » (ci-dessous) : un canevas ordinaire, sans 3D du navigateur. Il marche partout.
//   - lib/scene3d.js : three.js, avec éclairage et ombres portées, quand le navigateur sait afficher de la 3D.
// Comme les deux partent de la même description, le personnage et le mouvement sont identiques dans les deux cas.

import { LEN, SOL, dessiner, reglages } from './figure.mjs';

// ----- petits outils de calcul dans l'espace -----
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const long = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = long(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const AX = [1, 0, 0], AY = [0, 1, 0], AZ = [0, 0, 1];

// couleur : un ton clair et son ombre (c'est ce qui donne l'aspect illustration à plat)
const ton = (hex, k = 0.8) => {
  const rgb = (m) => `rgb(${Math.round(((hex >> 16) & 255) * m)},${Math.round(((hex >> 8) & 255) * m)},${Math.round((hex & 255) * m)})`;
  return { hex, c: rgb(1), o: rgb(k) };
};
const uni = (hex) => { const t = ton(hex, 1); return t; }; // sans ombre (yeux, câbles)
const T = {
  metal: ton(0xc3c9d4, 0.74), coussin: ton(0x4a5378), disque: ton(0x2a3154, 0.72), vert: ton(0x2bd66b),
  tapis: ton(0x3a4266), bande: ton(0x262c4a), semelle: ton(0xffffff, 0.86), oeil: uni(0x1b2140), cable: uni(0x9aa0b4), roue: uni(0x7c85ad),
};

// rayon le long d'un profil [position (0 → 1), rayon], avec un passage adouci d'un point au suivant
export function rayon(profil, t) {
  for (let i = 1; i < profil.length; i++) {
    if (t <= profil[i][0] || i === profil.length - 1) {
      const [t0, r0] = profil[i - 1], [t1, r1] = profil[i];
      const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1)));
      return r0 + (r1 - r0) * u * u * (3 - 2 * u);
    }
  }
  return profil[0][1];
}
const troncon = (profil, t0, t1, k = 1, plus = 0) => Array.from({ length: 9 }, (_, i) => [i / 8, rayon(profil, t0 + ((t1 - t0) * i) / 8) * k + plus]);
// profil d'un tube de rayon constant, gardé en mémoire (les moteurs s'en servent comme d'une clé)
const droits = new Map();
const droit = (r) => { const k = Math.round(r * 100); if (!droits.has(k)) droits.set(k, [[0, r], [1, r]]); return droits.get(k); };

// Deux gabarits : H (homme) et F (femme).
const GABARITS = {
  H: {
    ep: 10.8, han: 4.9,
    torse: [[0, 5.5], [0.18, 5.0], [0.38, 4.7], [0.6, 6.2], [0.78, 7.3], [0.92, 6.5], [1, 3.9]], torseEch: [0.8, 1.42], coupe: 0,
    delto: 4.7, bras: [[0, 3.8], [0.4, 4.4], [1, 3.0]], avant: [[0, 3.1], [0.3, 3.6], [1, 2.1]], main: 2.5,
    cuisse: [[0, 5.3], [0.3, 5.9], [0.75, 4.3], [1, 3.7]], tibia: [[0, 3.6], [0.25, 4.4], [0.6, 3.1], [1, 2.3]], genou: 3.6,
    cou: [[0, 3.5], [1, 2.8]], tete: 1, short: true, buste: { r: 3.1, av: 2.0, z: 3.6, t: 0.71 }, queue: false,
    haut: ton(0x2bd66b), bas: ton(0x33407a), chaussure: ton(0xff6f61), peau: ton(0xffcfa5, 0.84), cheveux: ton(0x1b2140, 0.78), jambeNue: true,
  },
  F: {
    ep: 7.7, han: 5.4,
    torse: [[0, 6.0], [0.15, 5.6], [0.4, 3.9], [0.62, 4.9], [0.76, 5.3], [0.92, 4.7], [1, 2.9]], torseEch: [0.84, 1.34], coupe: 0.36,
    delto: 2.9, bras: [[0, 2.5], [0.4, 2.65], [1, 2.0]], avant: [[0, 2.1], [0.3, 2.25], [1, 1.5]], main: 2.0,
    cuisse: [[0, 5.2], [0.3, 5.3], [0.75, 3.8], [1, 3.2]], tibia: [[0, 3.1], [0.25, 3.6], [0.6, 2.7], [1, 1.9]], genou: 3.1,
    cou: [[0, 2.4], [1, 2.0]], tete: 0.95, short: false, buste: { r: 2.5, av: 2.5, z: 2.5, t: 0.69 }, queue: true,
    haut: ton(0xff6f61), bas: ton(0x33407a), chaussure: ton(0x2bd66b), peau: ton(0xffd9ba, 0.84), cheveux: ton(0x1b2140, 0.78), jambeNue: false,
  },
};
// profils fixes, calculés une fois par gabarit
const FIXES = {
  bassin: [[0, 4.9], [0.5, 5.5], [1, 4.9]], queue: [[0, 2.5], [0.5, 2.3], [1, 0.9]],
  chaussure: [[0, 2.7], [0.6, 2.4], [1, 1.9]], semelle: [[0, 1.0], [1, 0.9]],
};
for (const g of Object.values(GABARITS)) {
  g.pTorseBas = g.coupe ? troncon(g.torse, 0, g.coupe) : null;
  g.pTorseHaut = troncon(g.torse, g.coupe, 1);
  g.pShort = g.short ? troncon(g.cuisse, 0, 0.3, 1.12, 0.3) : null;
  g.oreille = uni(0); g.oreille.c = g.oreille.o = g.peau.o; g.oreille.hex = null; g.oreille.css = g.peau.o;
}

// Articulation du milieu dans l'espace : sur le cercle possible, on prend le point tourné vers « repere ».
function plier(R, C, l1, l2, repere) {
  const v = sub(C, R), reel = long(v) || 0.001;
  const d = Math.min(Math.max(reel, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const le = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - le * le));
  const axe = mul(v, 1 / reel), M = add(R, mul(axe, le));
  let cote = sub(repere, M);
  cote = sub(cote, mul(axe, dot(cote, axe)));
  if (long(cote) < 0.001) cote = Math.abs(axe[1]) < 0.9 ? AY : AX;
  return add(M, mul(unit(cote), h));
}

export const TANGAGE = 0.17, CIBLE = [2, 49, 0], DEMI = 57;

// Décrit la scène : appelle les pièces de « m » (membre, boule, pave, disque, trait, anneau).
// vers : direction de l'œil, pour ne dessiner les yeux que de face (inutile pour un moteur qui gère la profondeur).
// Rend { surTapis, J } : si le personnage est sur un tapis de course, et les articulations de profil.
export function composer(m, anim, p, sexe, vers = null) {
  const g = GABARITS[sexe] || GABARITS.H, d = dessiner(anim, p), o = reglages(anim), J = d.joints;
  const P = (q, z = 0) => [q[0] - 60, SOL - q[1], z]; // repère du squelette → espace
  const tube = (A, B, r = 1.15, couleur = T.metal, biais = -0.4) => m.membre(A, B, droit(r), couleur, { biais });

  // ----- le corps -----
  const hip = P(J.hip), sh = P(J.sh), tete = P(d.tete);
  const axe = unit(sub(sh, hip)), devant = [axe[1], -axe[0], 0];
  const bas = add(hip, mul(axe, -1.2)), Lt = LEN.torso + 2.4, le = (t) => add(bas, mul(axe, Lt * t));
  m.membre(P(J.hip, -(g.han + 1.6)), P(J.hip, g.han + 1.6), FIXES.bassin, g.bas, { biais: -0.3 });
  if (g.coupe) m.membre(le(0), le(g.coupe), g.pTorseBas, g.bas, { ech: g.torseEch, devant });
  m.membre(le(g.coupe), le(1), g.pTorseHaut, g.haut, { ech: g.torseEch, devant, biais: 0.05 });
  for (const s of [1, -1]) m.boule(add(add(le(g.buste.t), mul(devant, g.buste.av)), [0, 0, s * g.buste.z]), g.buste.r, g.haut, 0.3);

  // tête : crâne, mâchoire, cheveux derrière et dessus, yeux, nez, oreilles
  const hautTete = unit(sub(tete, sh)), face = [hautTete[1], -hautTete[0], 0], e = g.tete;
  const pt = (f, h, z = 0) => add(add(add(tete, mul(face, f * e)), mul(hautTete, h * e)), [0, 0, z * e]);
  m.membre(add(sh, mul(hautTete, -1)), pt(0, -3.5), g.cou, g.peau, { biais: -0.2 });
  m.boule(pt(0, 0), 6.0 * e, g.peau);
  m.boule(pt(1.0, -3.1), 4.4 * e, g.peau, -0.05);
  m.boule(pt(-1.7, 1.5), 6.25 * e, g.cheveux, -0.02);
  if (g.queue) {
    m.boule(pt(-6.4, 2.6), 3.0 * e, g.cheveux);
    m.membre(pt(-7.0, 1.5), pt(-9.4, -11.5), FIXES.queue, g.cheveux);
    m.boule(pt(1.6, 4.7), 3.3 * e, g.cheveux, 0.2); // frange
  } else m.boule(pt(2.6, 5.0), 2.9 * e, g.cheveux, 0.2); // mèche sur le front
  m.boule(pt(6.0, -1.0), 1.05 * e, g.peau, 0.1);
  for (const s of [1, -1]) {
    const oeil = pt(5.35, 0.7, s * 2.25);
    if (!vers || dot(sub(oeil, tete), vers) > 2.2) m.boule(oeil, 0.72 * e, T.oeil, 0.4, true);
    m.boule(pt(-0.6, -0.6, s * 5.4), 1.0 * e, g.oreille, 0, true);
  }

  const mains = [];
  for (const s of [1, -1]) {
    const pres = s === 1;
    // bras
    const Ep = P(J.sh, s * g.ep), h3 = pres ? d.hn3 : d.hf3;
    const H = h3 ? [h3[0] - 60, SOL - h3[1], s * (g.ep + h3[2])] : P(pres ? J.hn : J.hf, s * (g.ep + o.mains));
    const Cd = plier(Ep, H, LEN.bras, LEN.avant, P(pres ? J.coudeN : J.coudeF, s * (g.ep + o.coudes + 2)));
    const av = unit(sub(H, Cd));
    m.boule(Ep, g.delto, g.peau, 0.15);
    m.membre(Ep, Cd, g.bras, g.peau);
    m.boule(Cd, g.bras[2][1] * 0.92, g.peau);
    m.membre(Cd, add(H, mul(av, -1.6)), g.avant, g.peau);
    m.boule(add(H, mul(av, 0.5)), g.main, g.peau, 0.1);
    mains.push(H);
    // jambe
    const A = P(J.hip, s * g.han), F = P(pres ? J.fn : J.ff, s * (g.han + o.pieds));
    const G = plier(A, F, LEN.cuisse, LEN.tibia, P(pres ? J.genouN : J.genouF, s * (g.han + o.genoux + o.pieds * 0.6)));
    if (G[1] < 1.5) G[1] = 1.5;
    m.membre(A, G, g.cuisse, g.short ? g.peau : g.bas);
    if (g.short) m.membre(entre(A, G, -0.03), entre(A, G, 0.52), g.pShort, g.bas, { biais: 0.25 });
    m.boule(G, g.genou * 0.9, g.jambeNue ? g.peau : g.bas);
    // pied : à angle droit du tibia. Debout il est à plat ; en appui face au sol, il repose sur les orteils.
    const tib = unit(sub(F, G)), n2 = Math.hypot(tib[0], tib[1]) || 1;
    const fd = [-tib[1] / n2, tib[0] / n2, 0], dessus = [-tib[0] / n2, -tib[1] / n2, 0];
    const surOrteils = fd[1] < -0.5;
    const talon = surOrteils ? add(F, mul(fd, -8)) : add(F, mul(fd, -1.8));
    const orteil = surOrteils ? F : add(F, mul(fd, 7.2));
    m.membre(G, add(talon, mul(dessus, 2.6)), g.tibia, g.jambeNue ? g.peau : g.bas);
    m.membre(add(talon, mul(dessus, 2.3)), add(orteil, mul(dessus, 1.7)), FIXES.chaussure, g.chaussure, { biais: 0.1 });
    m.membre(add(talon, mul(dessus, 0.55)), add(orteil, mul(dessus, 0.55)), FIXES.semelle, T.semelle, { biais: 0.05 });
  }

  // ----- le matériel -----
  let surTapis = false;
  for (const a of d.materiel) {
    switch (a.k) {
      case 'dalle': {
        const A = P(a.a), B = P(a.b), U = unit(sub(B, A));
        m.pave(entre(A, B, 0.5), U, long(sub(B, A)) / 2, [-U[1], U[0], 0], 1.6, a.larg / 2, T.coussin, -1.2);
        break;
      }
      case 'tube': for (const z of a.zs) tube(P(a.a, z), P(a.b, z)); break;
      case 'cable': m.trait(P(a.a), P(a.b), T.cable, 0.9); break;
      case 'cable3': m.trait([a.a[0] - 60, SOL - a.a[1], a.a[2]], a.b === 'hn' ? mains[0] : mains[1], T.cable, 0.9); break;
      case 'barre': {
        const c = P(a.c);
        tube(add(c, [0, 0, -31]), add(c, [0, 0, 31]), 0.9, T.metal, 0);
        for (const s of [1, -1]) { m.disque(add(c, [0, 0, s * 22]), AZ, 6.8, 2.4, T.disque, T.vert); m.disque(add(c, [0, 0, s * 24.8]), AZ, 5.2, 2, T.disque, null); }
        break;
      }
      case 'halt': for (const h of mains) { tube(add(h, [-3.6, 0, 0]), add(h, [3.6, 0, 0]), 0.8, T.metal, 0.3); for (const s of [1, -1]) m.disque(add(h, [s * 3.7, 0, 0]), AX, 2.7, 2.6, T.disque, null, 0.3); } break;
      case 'poignee': tube(P(a.c, -(g.ep + o.mains + 4.5)), P(a.c, g.ep + o.mains + 4.5), 0.9, T.metal, 0.2); break;
      case 'roue': m.anneau(P(a.c), a.r, a.r > 6 ? T.roue : T.metal, 2.3); break;
      case 'boule': tube(P(a.c, -(g.han + 4.5)), P(a.c, g.han + 4.5), a.r, T.coussin, 0); break;
      case 'fixe': { const c = P(a.c); tube(add(c, [0, 0, -25]), add(c, [0, 0, 25]), 1.0, T.metal, 0); for (const s of [1, -1]) tube(add(c, [0, 0, s * 25]), [c[0], -4, s * 25], 1.4); break; }
      case 'tapis': {
        surTapis = true;
        m.pave([4, -2.7, 0], AX, 39, AY, 2.7, 15, T.tapis, -60);
        m.pave([2, 0.05, 0], AX, 35, AY, 0.3, 10.5, T.bande, -59);
        for (const s of [1, -1]) { tube([33, -1, s * 13], [40, 50, s * 13], 1.3); tube([40, 46, s * 13], [20, 42, s * 13], 1.1); }
        m.pave([40.5, 53, 0], [-0.29, 0.96, 0], 5.5, [0.96, 0.29, 0], 1.7, 14.5, T.coussin, 0);
        break;
      }
      default: break;
    }
  }
  return { surTapis, J };
}

const LUM = (() => { const l = Math.hypot(0.5, 0.85); return [-0.5 / l, -0.85 / l]; })(); // la lumière vient d'en haut à gauche de l'écran
const LUM3 = unit([0.35, 0.85, 0.4]);

// Moteur « canevas » : dessine le mouvement « anim » à la phase p pour le profil « sexe » (H ou F), dans un carré de « cote » pixels.
// lacet : angle autour du personnage (0 = profil, 1,57 = face). Par défaut, l'angle prévu pour ce mouvement.
export function peindre(ctx, cote, anim, p, sexe, lacet) {
  const psi = lacet ?? reglages(anim).vue, k = cote / (DEMI * 2);
  const vers = [Math.sin(psi) * Math.cos(TANGAGE), Math.sin(TANGAGE), Math.cos(psi) * Math.cos(TANGAGE)]; // vers l'œil
  const droite = [Math.cos(psi), 0, -Math.sin(psi)];
  const haut = [-Math.sin(psi) * Math.sin(TANGAGE), Math.cos(TANGAGE), -Math.cos(psi) * Math.sin(TANGAGE)];
  // point de l'espace → [x écran, y écran, proximité de l'œil]
  const E = (P) => { const q = sub(P, CIBLE); return [cote / 2 + dot(q, droite) * k, cote / 2 - dot(q, haut) * k, dot(q, vers)]; };
  const dir2 = (v) => [dot(v, droite), -dot(v, haut)]; // direction de l'espace → direction à l'écran
  const formes = []; // { z: proximité, f: tracé } ; tout est ensuite tracé du plus loin au plus près
  const pousser = (z, f) => formes.push({ z, f });

  const m = {
    // membre galbé de A à B (profil de rayons), avec une bande d'ombre du côté opposé à la lumière
    membre(A, B, profil, couleur, { ech, devant, biais = 0 } = {}) {
      const a = E(A), b = E(B);
      pousser((a[2] + b[2]) / 2 + biais, () => {
        const vx = b[0] - a[0], vy = b[1] - a[1], L = Math.hypot(vx, vy);
        const r0 = rayon(profil, 0) * k, r1 = rayon(profil, 1) * k;
        if (L < 0.6) { ctx.fillStyle = couleur.c; ctx.beginPath(); ctx.arc(a[0], a[1], Math.max(r0, r1), 0, 7); ctx.fill(); return; }
        const ux = vx / L, uy = vy / L, nx = -uy, ny = ux;
        let f = 1;
        if (ech) { // section ovale (buste) : la largeur vue dépend de l'angle
          const dv = dir2(devant), zv = dir2(AZ);
          f = Math.max(0.45, Math.hypot(ech[0] * (dv[0] * nx + dv[1] * ny), ech[1] * (zv[0] * nx + zv[1] * ny)));
        }
        const N = 12, w = [];
        for (let i = 0; i <= N; i++) w.push(rayon(profil, i / N) * k * f);
        const th = Math.atan2(uy, ux);
        ctx.fillStyle = couleur.c;
        ctx.beginPath();
        for (let i = 0; i <= N; i++) { const t = i / N; ctx.lineTo(a[0] + vx * t + nx * w[i], a[1] + vy * t + ny * w[i]); }
        ctx.arc(b[0], b[1], w[N], th + Math.PI / 2, th - Math.PI / 2, true);
        for (let i = N; i >= 0; i--) { const t = i / N; ctx.lineTo(a[0] + vx * t - nx * w[i], a[1] + vy * t - ny * w[i]); }
        ctx.arc(a[0], a[1], w[0], th - Math.PI / 2, th - Math.PI * 1.5, true);
        ctx.closePath(); ctx.fill();
        const s = nx * LUM[0] + ny * LUM[1] < 0 ? 1 : -1;
        ctx.fillStyle = couleur.o;
        ctx.beginPath();
        for (let i = 0; i <= N; i++) { const t = i / N; ctx.lineTo(a[0] + vx * t + s * nx * w[i], a[1] + vy * t + s * ny * w[i]); }
        for (let i = N; i >= 0; i--) { const t = i / N; ctx.lineTo(a[0] + vx * t + s * nx * w[i] * 0.3, a[1] + vy * t + s * ny * w[i] * 0.3); }
        ctx.closePath(); ctx.fill();
      });
    },
    // boule : un disque clair avec un croissant d'ombre
    boule(C, r, couleur, biais = 0, plat = false) {
      const c = E(C);
      pousser(c[2] + biais, () => {
        const R = r * k;
        if (plat) ctx.fillStyle = couleur.c;
        else {
          const gr = ctx.createRadialGradient(c[0] + LUM[0] * R * 0.42, c[1] + LUM[1] * R * 0.42, 0, c[0] + LUM[0] * R * 0.42, c[1] + LUM[1] * R * 0.42, R * 1.32);
          gr.addColorStop(0, couleur.c); gr.addColorStop(0.74, couleur.c); gr.addColorStop(0.745, couleur.o); gr.addColorStop(1, couleur.o);
          ctx.fillStyle = gr;
        }
        ctx.beginPath(); ctx.arc(c[0], c[1], R, 0, 7); ctx.fill();
      });
    },
    // pavé (banc, siège, plateau) : centre, axe de longueur U, axe d'épaisseur V, largeur le long de z
    pave(Cn, U, hl, V, ht, hd, couleur, biais = 0) {
      pousser(E(Cn)[2] + biais, () => {
        const coin = (i, j, n) => E(add(add(add(Cn, mul(U, i * hl)), mul(V, j * ht)), mul(AZ, n * hd)));
        const faces = [[U, [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]], [mul(U, -1), [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]]],
          [V, [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]], [mul(V, -1), [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
          [AZ, [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [mul(AZ, -1), [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]]];
        for (const [n, pts] of faces) {
          if (dot(n, vers) <= 0.01) continue;
          ctx.fillStyle = dot(n, LUM3) > 0.3 ? couleur.c : couleur.o;
          ctx.beginPath();
          for (const [i, j, q] of pts) { const c = coin(i, j, q); ctx.lineTo(c[0], c[1]); }
          ctx.closePath(); ctx.fill();
        }
      });
    },
    // disque épais (poids de barre, d'haltère) d'axe donné
    disque(Cn, axe, r, ep, couleur, lisere, biais = 0) {
      pousser(E(Cn)[2] + biais, () => {
        const [p1, p2] = axe === AZ ? [AX, AY] : [AY, AZ];
        const s = dot(axe, vers) >= 0 ? 1 : -1;
        const cercle = (dec) => {
          ctx.beginPath();
          for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, q = E(add(add(Cn, mul(axe, dec)), add(mul(p1, Math.cos(a) * r), mul(p2, Math.sin(a) * r)))); ctx.lineTo(q[0], q[1]); }
          ctx.closePath();
        };
        ctx.fillStyle = couleur.o;
        for (let i = 0; i < 4; i++) { cercle(s * ep * (i / 3 - 0.5)); ctx.fill(); }
        ctx.fillStyle = couleur.c; cercle(s * ep * 0.5); ctx.fill();
        if (lisere) { ctx.strokeStyle = lisere.c; ctx.lineWidth = 0.9 * k; ctx.stroke(); }
      });
    },
    trait(A, B, couleur, larg) {
      const a = E(A), b = E(B);
      pousser((a[2] + b[2]) / 2, () => { ctx.strokeStyle = couleur.c; ctx.lineWidth = larg * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
    },
    // anneau dans le plan du profil (roue de vélo)
    anneau(C, r, couleur, larg) {
      pousser(E(C)[2] - 0.5, () => {
        ctx.strokeStyle = couleur.c; ctx.lineWidth = larg * k; ctx.beginPath();
        for (let i = 0; i <= 28; i++) { const an = (i / 28) * Math.PI * 2, q = E(add(C, [Math.cos(an) * r, Math.sin(an) * r, 0])); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
      });
    },
  };

  const { surTapis, J } = composer(m, anim, p, sexe, vers);

  // tracé : le sol, l'ombre au sol, puis toutes les pièces
  ctx.clearRect(0, 0, cote, cote);
  const ySol = surTapis ? -5.6 : -0.3;
  const rond = (cx, cz, rx, rz, y) => { ctx.beginPath(); for (let i = 0; i < 40; i++) { const an = (i / 40) * Math.PI * 2, q = E([cx + Math.cos(an) * rx, y, cz + Math.sin(an) * rz]); ctx.lineTo(q[0], q[1]); } ctx.closePath(); };
  rond(0, 0, 54, 54, ySol); ctx.fillStyle = 'rgba(24,34,58,.92)'; ctx.fill(); ctx.strokeStyle = 'rgba(61,255,134,.45)'; ctx.lineWidth = Math.max(1, 0.5 * k); ctx.stroke();
  const xs = [J.hip, J.sh, J.fn, J.ff, J.hn, J.hf].map((q) => q[0] - 60), x0 = Math.min(...xs), x1 = Math.max(...xs);
  rond((x0 + x1) / 2, 0, (x1 - x0) / 2 + 9, 13, surTapis ? 0.4 : ySol + 0.1); ctx.fillStyle = 'rgba(5,8,20,.34)'; ctx.fill();
  formes.sort((a, b) => a.z - b.z);
  for (const f of formes) f.f();
}

export { reglages };
