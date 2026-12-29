// Petit moteur de personnage animé pour les aperçus d'exercices.
// Vue de profil, le personnage regarde vers la droite, dans un carré de 120 × 120.
// Chaque mouvement est une fonction de la phase p (0 → 1, en boucle) qui donne :
// la position des hanches, l'inclinaison du buste, et où vont les mains et les pieds.
// Les coudes et les genoux sont calculés (cinématique inverse), donc les membres gardent leur longueur.

export const LEN = { torso: 30, bras: 14, avant: 14, cuisse: 23, tibia: 23, tete: 6.5, cou: 4 };
export const SOL = 108;

const RAD = Math.PI / 180;
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
// 0° = vers le haut, 90° = vers l'avant (droite), 180° = vers le bas, 270° = vers l'arrière
const dir = (deg, len) => [Math.sin(deg * RAD) * len, -Math.cos(deg * RAD) * len];
const osc = (p) => 0.5 - 0.5 * Math.cos(2 * Math.PI * p); // 0 → 1 → 0, en douceur
const epaule = (hip, t) => add(hip, dir(t, LEN.torso));

// Articulation du milieu (coude ou genou) entre a et c. Deux solutions existent :
// « vers » dit laquelle garder (bas, haut, avant ou arriere).
function plie(a, c, l1, l2, vers) {
  const dx = c[0] - a[0], dy = c[1] - a[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const base = Math.atan2(dy, dx), ouv = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const A = [a[0] + Math.cos(base + ouv) * l1, a[1] + Math.sin(base + ouv) * l1];
  const B = [a[0] + Math.cos(base - ouv) * l1, a[1] + Math.sin(base - ouv) * l1];
  if (vers === 'bas') return A[1] >= B[1] ? A : B;
  if (vers === 'haut') return A[1] <= B[1] ? A : B;
  if (vers === 'avant') return A[0] >= B[0] ? A : B;
  return A[0] <= B[0] ? A : B; // arriere
}

// Côté où plient les coudes (c) et les genoux (g) pour chaque mouvement. Par défaut : coudes en arrière, genoux en avant.
const PLIS = {
  squat: { c: 'bas' }, squatBarre: { c: 'bas' }, presse: { c: 'bas', g: 'haut' }, pressePecs: { c: 'bas' },
  couche: { c: 'avant', g: 'haut' }, incline: { c: 'bas', g: 'haut' }, tirageHaut: { c: 'bas' }, traction: { c: 'avant' },
  rowingBarre: { c: 'haut' }, tirageBas: { c: 'bas', g: 'haut' }, facePull: { c: 'haut' }, epaulesAssis: { c: 'bas' },
  epaulesDebout: { c: 'bas' }, laterales: { c: 'bas' }, legCurl: { c: 'bas', g: 'haut' }, hipThrust: { c: 'haut', g: 'haut' },
  crunch: { c: 'haut', g: 'haut' }, releves: { c: 'haut', g: 'haut' }, twist: { c: 'bas', g: 'haut' }, pompes: { c: 'haut', g: 'haut' },
  planche: { c: 'arriere', g: 'haut' }, plancheCote: { c: 'arriere', g: 'haut' }, climbers: { c: 'haut', g: 'haut' }, burpees: { c: 'haut', g: 'haut' }, velo: { c: 'bas' },
};

// ----- accessoires (traits gris) -----
const ligne = (a, b) => ['l', a, b];
const rond = (c, r) => ['c', c, r];
const PIEDS = { fn: [63, SOL], ff: [57, SOL] };
const DEBOUT = [60, 62];

// course, marche, sprint : les deux jambes tournent en opposition
const foulee = (amp, leve, penche, saut, bras) => (p) => {
  const a = 2 * Math.PI * p;
  const hip = [60, 66 - saut * Math.abs(Math.sin(a))];
  const s = epaule(hip, penche);
  const pied = (ph) => [60 + amp * Math.sin(ph), SOL - leve * Math.max(0, Math.cos(ph))];
  return {
    hip, t: penche,
    fn: pied(a), ff: pied(a + Math.PI),
    hn: add(s, [4 - bras * Math.sin(a), 21]), hf: add(s, [4 + bras * Math.sin(a), 21]),
    eb: 1,
  };
};

export const ANIMS = {
  squat: { t: 2.6, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [50, 84], k), t = lerp(3, 34, k), s = epaule(hip, t);
    return { hip, t, ...PIEDS, hn: mix(add(s, [3, 27]), add(s, [26, 2]), k) };
  } },
  squatBarre: { t: 3, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [50, 84], k), t = lerp(4, 32, k), s = epaule(hip, t);
    return { hip, t, ...PIEDS, hn: add(s, [6, 3]), acc: [rond(add(s, [-3, -2]), 6)] };
  } },
  presse: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [46, 96], foot = mix([74, 72], [83, 71], k), s = epaule(hip, -30);
    return { hip, t: -30, fn: foot, ff: foot, hn: add(s, [12, 22]),
      acc: [ligne([50, 102], [28, 64]), ligne([40, 102], [62, 102]), ligne(add(foot, [2, -14]), add(foot, [7, 9]))] };
  } },
  pressePecs: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [44, 86], s = epaule(hip, -5), h = mix(add(s, [10, 6]), add(s, [27, 3]), k);
    return { hip, t: -5, fn: [64, SOL], ff: [60, SOL], hn: h,
      acc: [ligne([36, 91], [58, 91]), ligne([38, 91], [35, 50]), ligne(add(h, [0, -6]), add(h, [0, 6])), ligne([46, 91], [46, SOL])] };
  } },
  couche: { t: 2.8, f: (p) => {
    const k = osc(p), h = mix([45, 56], [45, 71], k);
    return { hip: [72, 82], t: 270, fn: [90, SOL], ff: [86, SOL], hn: h,
      acc: [ligne([24, 88], [78, 88]), ligne([32, 88], [32, SOL]), ligne([72, 88], [72, SOL]), rond(h, 6)] };
  } },
  incline: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [58, 92], s = epaule(hip, -50), h = mix(add(s, [10, -25]), add(s, [11, -2]), k);
    return { hip, t: -50, fn: [80, SOL], ff: [76, SOL], hn: h,
      acc: [ligne([63, 97], [29, 68]), ligne([57, 97], [74, 97]), ligne([64, 97], [64, SOL]), rond(h, 3.5)] };
  } },
  ecarte: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [56, 62], h = mix([50, 50], [82, 47], k);
    return { hip, t: 8, fn: [64, SOL], ff: [50, SOL], hn: h, acc: [ligne([14, 14], h), ligne([14, 8], [14, SOL])] };
  } },
  tirageHaut: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [52, 88], s = epaule(hip, -6), h = mix(add(s, [8, -26]), add(s, [10, -4]), k);
    return { hip, t: -6, fn: [70, SOL], ff: [66, SOL], hn: h,
      acc: [ligne([44, 93], [64, 93]), ligne([54, 93], [54, SOL]), ligne(h, [60, 6]), ligne([52, 6], [68, 6]), rond(h, 2.5)] };
  } },
  traction: { t: 3, f: (p) => {
    const k = osc(p), s = mix([60, 41], [60, 23], k), hip = add(s, [-3, 30]), foot = add(hip, [-12, 33]);
    return { hip, sh: s, fn: foot, ff: add(foot, [-3, 0]), hn: [60, 14],
      acc: [ligne([42, 13], [78, 13]), ligne([42, 6], [42, 20]), ligne([78, 6], [78, 20])] };
  } },
  rowingBarre: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [50, 66], s = epaule(hip, 58), h = mix(add(s, [0, 27]), add(s, [-10, 14]), k);
    return { hip, t: 58, fn: [56, SOL], ff: [50, SOL], hn: h, tete: -35, acc: [rond(h, 6)] };
  } },
  tirageBas: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [44, 92], t = lerp(12, -8, k), h = mix([76, 66], [54, 70], k);
    return { hip, t, fn: [86, 90], ff: [86, 90], hn: h,
      acc: [ligne([32, 97], [72, 97]), ligne([40, 97], [40, SOL]), ligne([88, 80], [88, 100]), ligne([106, 66], h), ligne([106, 40], [106, SOL])] };
  } },
  facePull: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [56, 62], h = mix([80, 36], [63, 30], k);
    return { hip, t: -4, fn: [64, SOL], ff: [50, SOL], hn: h, acc: [ligne([108, 32], h), ligne([108, 8], [108, SOL])] };
  } },
  curl: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [2, 27]), add(s, [10, -3]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [rond(h, 4)] };
  } },
  triceps: { t: 2.4, f: (p) => {
    const k = osc(p), hip = [56, 62], s = epaule(hip, 10), h = mix(add(s, [14, 8]), add(s, [8, 26]), k);
    return { hip, t: 10, fn: [62, SOL], ff: [52, SOL], hn: h, acc: [ligne(h, [h[0] + 2, 6]), ligne([62, 6], [80, 6])] };
  } },
  dips: { t: 2.8, f: (p) => {
    const k = osc(p), s = mix([58, 37], [53, 51], k), hip = add(s, [-4, 29.7]), foot = add(hip, [-15, 26]);
    return { hip, sh: s, fn: foot, ff: add(foot, [-3, 0]), hn: [60, 64],
      acc: [ligne([46, 65], [74, 65]), ligne([50, 65], [50, SOL]), ligne([70, 65], [70, SOL])] };
  } },
  epaulesAssis: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [50, 88], s = epaule(hip, -3), h = mix(add(s, [9, -2]), add(s, [4, -27]), k);
    return { hip, t: -3, fn: [70, SOL], ff: [66, SOL], hn: h,
      acc: [ligne([42, 93], [62, 93]), ligne([44, 93], [42, 54]), ligne([52, 93], [52, SOL]), rond(h, 3.5)] };
  } },
  epaulesDebout: { t: 2.6, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [9, -2]), add(s, [3, -27]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [rond(h, 3.5)] };
  } },
  laterales: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 2), h = mix(add(s, [3, 27]), add(s, [25, 4]), k);
    return { hip: DEBOUT, t: 2, ...PIEDS, hn: h, acc: [rond(h, 3.5)] };
  } },
  legCurl: { t: 2.6, f: (p) => {
    const k = osc(p), foot = mix([88, 84], [62, 104], k);
    return { hip: [44, 82], t: -14, fn: foot, ff: foot, hn: [45, 78],
      acc: [ligne([36, 87], [68, 87]), ligne([38, 87], [30, 50]), ligne([46, 87], [46, SOL]), rond(add(foot, [3, -4]), 3)] };
  } },
  hipThrust: { t: 2.8, f: (p) => {
    const k = osc(p), hip = mix([60, 94], [62, 77], k);
    return { hip, sh: [34, 76], fn: [86, SOL], ff: [82, SOL], hn: add(hip, [-3, -5]),
      acc: [ligne([14, 80], [36, 80]), ligne([16, 80], [16, SOL]), ligne([34, 80], [34, SOL]), rond(add(hip, [1, -8]), 6)] };
  } },
  souleve: { t: 3, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [52, 64], k), t = lerp(4, 76, k), h = add(epaule(hip, t), [0, 27]);
    return { hip, t, fn: [62, SOL], ff: [58, SOL], hn: h, tete: -30 * k, acc: [rond(h, 6)] };
  } },
  fentes: { t: 2.8, f: (p) => {
    const k = osc(p), hip = mix([58, 66], [58, 81], k), s = epaule(hip, 2), h = add(s, [2, 27]);
    return { hip, t: 2, fn: [76, SOL], ff: [36, SOL], hn: h, acc: [rond(h, 3.5)] };
  } },
  mollets: { t: 1.8, f: (p) => {
    const k = osc(p), hip = [60, 62 - 5 * k], h = add(epaule(hip, 0), [2, 27]);
    return { hip, t: 0, fn: [62, SOL - 5 * k], ff: [58, SOL - 5 * k], hn: h, acc: [rond(h, 4), ligne([52, SOL], [72, SOL])] };
  } },
  crunch: { t: 2.2, f: (p) => {
    const k = osc(p), hip = [68, 102], t = lerp(272, 300, k), s = epaule(hip, t);
    return { hip, t, fn: [92, 106], ff: [90, 106], hn: add(s, dir(t, 9)) };
  } },
  releves: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [56, 102], foot = add(hip, dir(lerp(88, 8, k), 45.5));
    return { hip, t: 270, fn: foot, ff: foot, hn: [44, 104] };
  } },
  twist: { t: 2, f: (p) => {
    const hip = [58, 102], s = epaule(hip, 322);
    return { hip, t: 322, fn: [90, 96], ff: [88, 96], hn: mix(add(s, [21, 9]), add(s, [8, 15]), osc(p)) };
  } },
  planche: { t: 3.2, f: (p) => {
    const k = osc(p);
    return { hip: [66, 92 - 1.5 * k], t: 85, fn: [22, 106], ff: [22, 106], hn: [108, 105] };
  } },
  plancheCote: { t: 3.2, f: (p) => {
    const k = osc(p), hip = [64, 88 - 2 * k], s = epaule(hip, 72);
    return { hip, t: 72, fn: [22, 106], ff: [24, 106], hn: [94, 106], hf: add(s, [3, -27]) };
  } },
  pompes: { t: 2.2, f: (p) => {
    const k = osc(p);
    return { hip: mix([63, 90], [64, 98], k), t: lerp(70, 85, k), fn: [20, 106], ff: [20, 106], hn: [94, 106.5] };
  } },
  climbers: { t: 0.9, f: (p) => {
    const k = osc(p);
    return { hip: [63, 90], t: 70, hn: [94, 106.5],
      fn: mix([20, 106], [72, 105], k), ff: mix([20, 106], [72, 105], 1 - k) };
  } },
  burpees: { t: 3.2, f: (p) => {
    const A = { hip: [60, 62], t: 3, hn: [63, 59], fn: [62, SOL] };
    const B = { hip: [60, 90], t: 62, hn: [89, 103], fn: [64, SOL] };
    const C = { hip: [63, 90], t: 70, hn: [94, 106.5], fn: [20, 106] };
    const etapes = [A, B, C, B, A], x = p * 4, i = Math.min(3, Math.floor(x)), k = osc((x - i) / 2);
    const a = etapes[i], b = etapes[i + 1];
    const fn = mix(a.fn, b.fn, k);
    return { hip: mix(a.hip, b.hip, k), t: lerp(a.t, b.t, k), hn: mix(a.hn, b.hn, k), fn, ff: fn };
  } },
  marche: { t: 1.3, f: foulee(9, 5, 2, 0.6, 5) },
  course: { t: 0.9, f: foulee(12, 13, 7, 2, 9) },
  sprint: { t: 0.6, f: foulee(13, 19, 13, 2.5, 12) },
  corde: { t: 0.55, f: (p) => {
    const k = osc(p), hip = [60, 63 - 5 * k], s = epaule(hip, 0), a = 2 * Math.PI * p;
    return { hip, t: 0, fn: [62, SOL - 5 * k], ff: [58, SOL - 5 * k], hn: add(s, [9 + 2 * Math.cos(a), 21 + 2 * Math.sin(a)]) };
  } },
  velo: { t: 1.2, f: (p) => {
    const a = 2 * Math.PI * p, c = [58, 94], pied = (ph) => [c[0] + 8 * Math.cos(ph), c[1] + 8 * Math.sin(ph)];
    return { hip: [44, 60], t: 32, fn: pied(a), ff: pied(a + Math.PI), hn: [80, 52],
      acc: [rond([34, 96], 12), rond([88, 96], 12), rond(c, 8), ligne([38, 63], [50, 63]), ligne([44, 63], c), ligne(c, [80, 54]), ligne([80, 54], [88, 96]), ligne([34, 96], c)] };
  } },
};

const pt = (a) => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
const cercle = (c, r) => `M${(c[0] - r).toFixed(1)} ${c[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

// Calcule le squelette à la phase p. Rend les tracés SVG prêts à poser.
export function dessiner(nom, p) {
  const anim = ANIMS[nom] || ANIMS.squat;
  const o = anim.f(((p % 1) + 1) % 1);
  const hip = o.hip;
  const sh = o.sh || epaule(hip, o.t);
  const tl = Math.hypot(sh[0] - hip[0], sh[1] - hip[1]) || 1;
  const u = [(sh[0] - hip[0]) / tl, (sh[1] - hip[1]) / tl];
  // la tête suit le buste ; « tete » la redresse (degrés) quand le buste est penché
  const ta = Math.atan2(u[1], u[0]) + (o.tete || 0) * RAD;
  const tete = [sh[0] + Math.cos(ta) * (LEN.cou + LEN.tete), sh[1] + Math.sin(ta) * (LEN.cou + LEN.tete)];
  const hn = o.hn, hf = o.hf || o.hn, fn = o.fn, ff = o.ff || o.fn;
  const eb = PLIS[nom]?.c || 'arriere', kb = PLIS[nom]?.g || 'avant';
  const coudeN = plie(sh, hn, LEN.bras, LEN.avant, eb), coudeF = plie(sh, hf, LEN.bras, LEN.avant, eb);
  const genouN = plie(hip, fn, LEN.cuisse, LEN.tibia, kb), genouF = plie(hip, ff, LEN.cuisse, LEN.tibia, kb);
  const loin = `M${pt(sh)}L${pt(coudeF)}L${pt(hf)}M${pt(hip)}L${pt(genouF)}L${pt(ff)}`;
  const pres = `M${pt(hip)}L${pt(sh)}M${pt(sh)}L${pt(coudeN)}L${pt(hn)}M${pt(hip)}L${pt(genouN)}L${pt(fn)}`;
  const acc = (o.acc || []).map((a) => (a[0] === 'l' ? `M${pt(a[1])}L${pt(a[2])}` : cercle(a[1], a[2]))).join('');
  return { loin, pres, acc, tete, joints: { hip, sh, hn, hf, fn, ff, coudeN, coudeF, genouN, genouF } };
}

export const duree = (nom) => (ANIMS[nom] || ANIMS.squat).t;
