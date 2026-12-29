// Moteur des aperçus d'exercices.
// Chaque mouvement est décrit de profil (le personnage regarde vers la droite) dans un carré de 120 × 120 :
// position des hanches, inclinaison du buste, où vont les mains et les pieds, en fonction de la phase p (0 → 1, en boucle).
// Les coudes et les genoux sont calculés (cinématique inverse), donc les membres gardent leur longueur.
// lib/scene3d.js reprend ce squelette pour l'afficher en 3D ; « dessiner » sert aussi de version simple en traits.

export const LEN = { torso: 30, bras: 15.5, avant: 15.5, cuisse: 23, tibia: 23, tete: 6.5, cou: 4 };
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

// Côté où plient les coudes (c) et les genoux (g). Par défaut : coudes en arrière, genoux en avant.
const PLIS = {
  squat: { c: 'bas' }, squatBarre: { c: 'bas' }, presse: { c: 'bas', g: 'haut' }, pressePecs: { c: 'bas' },
  couche: { c: 'avant', g: 'haut' }, incline: { c: 'bas', g: 'haut' }, tirageHaut: { c: 'bas' }, traction: { c: 'avant' },
  rowingBarre: { c: 'haut' }, tirageBas: { c: 'bas', g: 'haut' }, facePull: { c: 'haut' }, epaulesAssis: { c: 'bas' },
  epaulesDebout: { c: 'bas' }, laterales: { c: 'bas' }, legCurl: { c: 'bas', g: 'haut' }, hipThrust: { c: 'haut', g: 'haut' },
  crunch: { c: 'haut', g: 'haut' }, releves: { c: 'haut', g: 'haut' }, twist: { c: 'bas', g: 'haut' }, pompes: { c: 'haut', g: 'haut' },
  planche: { c: 'arriere', g: 'haut' }, plancheCote: { c: 'arriere', g: 'haut' }, climbers: { c: 'haut', g: 'haut' },
  burpees: { c: 'haut', g: 'haut' }, velo: { c: 'bas' },
};

// ----- matériel -----
// dalle : planche épaisse (banc, siège, dossier, plateau)   tube : barre de cadre, à une ou plusieurs profondeurs z
// cable : câble fin   barre : barre chargée tenue à deux mains   halt : haltères   poignee : barre courte tenue à deux mains
// roue : roue de vélo   fixe : barre de traction   tapis : tapis de course   boule : petit coussin rond
const dalle = (a, b, larg = 15) => ({ k: 'dalle', a, b, larg });
const tube = (a, b, zs = [0]) => ({ k: 'tube', a, b, zs });
const cable = (a, b) => ({ k: 'cable', a, b });
const barre = (c) => ({ k: 'barre', c });
const halt = (c) => ({ k: 'halt', c });
const poignee = (c) => ({ k: 'poignee', c });
const roue = (c, r) => ({ k: 'roue', c, r });
const fixe = (c) => ({ k: 'fixe', c });
const boule = (c, r) => ({ k: 'boule', c, r });
const TAPIS = { k: 'tapis' };
const COTES = [-10, 10]; // deux montants, un de chaque côté

const PIEDS = { fn: [63, SOL], ff: [57, SOL] };
const DEBOUT = [60, 62];

// course, marche, sprint : les deux jambes tournent en opposition
const foulee = (amp, leve, penche, saut, bras, acc) => (p) => {
  const a = 2 * Math.PI * p;
  const hip = [60, 66 - saut * Math.abs(Math.sin(a))];
  const s = epaule(hip, penche);
  const pied = (ph) => [60 + amp * Math.sin(ph), SOL - leve * Math.max(0, Math.cos(ph))];
  return {
    hip, t: penche, acc,
    fn: pied(a), ff: pied(a + Math.PI),
    hn: add(s, [4 - bras * Math.sin(a), 21]), hf: add(s, [4 + bras * Math.sin(a), 21]),
  };
};

export const ANIMS = {
  squat: { t: 2.6, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [50, 84], k), t = lerp(3, 34, k), s = epaule(hip, t);
    return { hip, t, ...PIEDS, hn: mix(add(s, [3, 27]), add(s, [26, 2]), k) };
  } },
  squatBarre: { t: 3, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [50, 84], k), t = lerp(4, 32, k), s = epaule(hip, t);
    return { hip, t, ...PIEDS, hn: add(s, [6, 3]), acc: [barre(add(s, [-3, -2]))] };
  } },
  presse: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [46, 96], foot = mix([74, 72], [83, 71], k), s = epaule(hip, -30);
    return { hip, t: -30, fn: foot, ff: foot, hn: add(s, [12, 22]),
      acc: [dalle([51, 102], [29, 64]), dalle([40, 103], [62, 103]), dalle(add(foot, [3, -14]), add(foot, [8, 9]), 22), tube([52, 106], [100, 80], COTES), tube([40, 106], [40, SOL + 3], COTES)] };
  } },
  pressePecs: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [44, 86], s = epaule(hip, -5), h = mix(add(s, [10, 6]), add(s, [27, 3]), k);
    return { hip, t: -5, fn: [64, SOL], ff: [60, SOL], hn: h,
      acc: [dalle([36, 92], [58, 92]), dalle([37, 90], [34, 50]), poignee(h), tube([46, 93], [46, SOL + 3]), tube(h, [72, 30], [-12, 12]), tube([72, 30], [40, 30], [-12, 12]), tube([40, 30], [40, SOL + 3], [-12, 12])] };
  } },
  couche: { t: 2.8, f: (p) => {
    const k = osc(p), h = mix([45, 56], [45, 71], k);
    return { hip: [72, 82], t: 270, fn: [90, SOL], ff: [86, SOL], hn: h,
      acc: [dalle([24, 89], [78, 89]), tube([32, 90], [32, SOL + 3], [-6, 6]), tube([72, 90], [72, SOL + 3], [-6, 6]), tube([38, 50], [38, SOL + 3], [-16, 16]), barre(h)] };
  } },
  incline: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [58, 92], s = epaule(hip, -50), h = mix(add(s, [10, -25]), add(s, [11, -2]), k);
    return { hip, t: -50, fn: [80, SOL], ff: [76, SOL], hn: h,
      acc: [dalle([64, 98], [28, 68]), dalle([57, 98], [75, 98]), tube([64, 99], [64, SOL + 3], [-6, 6]), tube([36, 76], [36, SOL + 3], [-6, 6]), halt(h)] };
  } },
  ecarte: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [56, 62], s = epaule(hip, 8), h = mix([50, 50], [82, 47], k);
    // en 3D : les bras partent écartés sur les côtés et se rejoignent devant
    const large = lerp(26, 3, k), h3 = mix(add(s, [2, 4]), add(s, [20, 12]), k);
    return { hip, t: 8, fn: [64, SOL], ff: [50, SOL], hn: h, hn3: [h3[0], h3[1], large], hf3: [h3[0], h3[1], -large],
      acc: [tube([40, 8], [40, SOL + 3], [-34, 34]), { k: 'cable3', a: [40, 20, 34], b: 'hn' }, { k: 'cable3', a: [40, 20, -34], b: 'hf' }, { k: 'cable2d', a: [14, 14], b: h }] };
  } },
  tirageHaut: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [52, 88], s = epaule(hip, -6), h = mix(add(s, [8, -26]), add(s, [10, -4]), k);
    return { hip, t: -6, fn: [70, SOL], ff: [66, SOL], hn: h,
      acc: [dalle([44, 94], [64, 94]), tube([54, 95], [54, SOL + 3]), cable(h, [60, 6]), tube([30, 6], [70, 6]), tube([30, 6], [30, SOL + 3]), poignee(h)] };
  } },
  traction: { t: 3, f: (p) => {
    const k = osc(p), s = mix([60, 44], [60, 24], k), hip = add(s, [-3, 30]), foot = add(hip, [-12, 31]);
    return { hip, sh: s, fn: foot, ff: add(foot, [-3, 0]), hn: [60, 14], acc: [fixe([60, 13])] };
  } },
  rowingBarre: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [50, 66], s = epaule(hip, 58), h = mix(add(s, [0, 27]), add(s, [-10, 14]), k);
    return { hip, t: 58, fn: [56, SOL], ff: [50, SOL], hn: h, tete: -35, acc: [barre(h)] };
  } },
  tirageBas: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [44, 92], t = lerp(12, -8, k), h = mix([76, 66], [54, 70], k);
    return { hip, t, fn: [86, 90], ff: [86, 90], hn: h,
      acc: [dalle([32, 98], [72, 98]), tube([40, 99], [40, SOL + 3], [-6, 6]), dalle([89, 80], [89, 100], 22), cable([106, 66], h), tube([106, 30], [106, SOL + 3], COTES), poignee(h)] };
  } },
  facePull: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [56, 62], h = mix([80, 36], [63, 30], k);
    return { hip, t: -4, fn: [64, SOL], ff: [50, SOL], hn: h, acc: [cable([108, 32], h), tube([108, 8], [108, SOL + 3], COTES), poignee(h)] };
  } },
  curl: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [2, 27]), add(s, [10, -3]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [barre(h)] };
  } },
  curlHalteres: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [2, 27]), add(s, [10, -3]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [halt(h)] };
  } },
  triceps: { t: 2.4, f: (p) => {
    const k = osc(p), hip = [56, 62], s = epaule(hip, 10), h = mix(add(s, [14, 8]), add(s, [8, 26]), k);
    return { hip, t: 10, fn: [62, SOL], ff: [52, SOL], hn: h, acc: [cable(h, [h[0] + 2, 6]), tube([62, 6], [92, 6]), tube([92, 6], [92, SOL + 3], COTES), poignee(h)] };
  } },
  dips: { t: 2.8, f: (p) => {
    const k = osc(p), s = mix([58, 37], [53, 51], k), hip = add(s, [-4, 29.7]), foot = add(hip, [-15, 26]);
    return { hip, sh: s, fn: foot, ff: add(foot, [-3, 0]), hn: [60, 64],
      acc: [tube([46, 66], [76, 66], COTES), tube([74, 66], [74, SOL + 3], COTES)] };
  } },
  epaulesAssis: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [50, 88], s = epaule(hip, -3), h = mix(add(s, [9, -2]), add(s, [4, -27]), k);
    return { hip, t: -3, fn: [70, SOL], ff: [66, SOL], hn: h,
      acc: [dalle([42, 94], [62, 94]), dalle([43, 92], [41, 54]), tube([52, 95], [52, SOL + 3]), halt(h)] };
  } },
  epaulesDebout: { t: 2.6, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [9, -2]), add(s, [3, -27]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [halt(h)] };
  } },
  laterales: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 2), h = mix(add(s, [3, 27]), add(s, [25, 4]), k);
    // en 3D : les bras montent sur les côtés jusqu'à l'horizontale
    const ang = lerp(8, 84, k) * RAD, y = s[1] + Math.cos(ang) * 30, z = Math.sin(ang) * 30;
    return { hip: DEBOUT, t: 2, ...PIEDS, hn: h, hn3: [s[0] + 3, y, z], hf3: [s[0] + 3, y, -z], acc: [halt(h)] };
  } },
  legCurl: { t: 2.6, f: (p) => {
    const k = osc(p), foot = mix([88, 84], [62, 104], k);
    return { hip: [44, 82], t: -14, fn: foot, ff: foot, hn: [45, 78],
      acc: [dalle([36, 88], [68, 88]), dalle([37, 86], [29, 50]), tube([46, 89], [46, SOL + 3], [-6, 6]), boule(add(foot, [3, -4]), 3)] };
  } },
  hipThrust: { t: 2.8, f: (p) => {
    const k = osc(p), hip = mix([60, 94], [62, 77], k);
    return { hip, sh: [34, 76], fn: [86, SOL], ff: [82, SOL], hn: add(hip, [-3, -5]),
      acc: [dalle([12, 82], [36, 82], 34), tube([16, 83], [16, SOL + 3], [-14, 14]), tube([34, 83], [34, SOL + 3], [-14, 14]), barre(add(hip, [1, -8]))] };
  } },
  souleve: { t: 3, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [52, 64], k), t = lerp(4, 76, k), h = add(epaule(hip, t), [0, 27]);
    return { hip, t, fn: [62, SOL], ff: [58, SOL], hn: h, tete: -30 * k, acc: [barre(h)] };
  } },
  fentes: { t: 2.8, f: (p) => {
    const k = osc(p), hip = mix([58, 66], [58, 81], k), s = epaule(hip, 2), h = add(s, [2, 27]);
    return { hip, t: 2, fn: [76, SOL], ff: [36, SOL], hn: h, acc: [halt(h)] };
  } },
  mollets: { t: 1.8, f: (p) => {
    const k = osc(p), hip = [60, 62 - 5 * k], h = add(epaule(hip, 0), [2, 27]);
    return { hip, t: 0, fn: [62, SOL - 5 * k], ff: [58, SOL - 5 * k], hn: h, acc: [halt(h)] };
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
    return { hip: [63, 90], t: 70, hn: [94, 106.5], fn: mix([20, 106], [72, 105], k), ff: mix([20, 106], [72, 105], 1 - k) };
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
  // les mêmes, sur tapis de course
  tapisMarche: { t: 1.3, f: foulee(9, 5, 2, 0.6, 5, [TAPIS]) },
  tapisCourse: { t: 0.9, f: foulee(12, 13, 7, 2, 9, [TAPIS]) },
  tapisSprint: { t: 0.6, f: foulee(13, 19, 13, 2.5, 12, [TAPIS]) },
  corde: { t: 0.55, f: (p) => {
    const k = osc(p), hip = [60, 63 - 5 * k], s = epaule(hip, 0), a = 2 * Math.PI * p;
    return { hip, t: 0, fn: [62, SOL - 5 * k], ff: [58, SOL - 5 * k], hn: add(s, [9 + 2 * Math.cos(a), 21 + 2 * Math.sin(a)]) };
  } },
  velo: { t: 1.2, f: (p) => {
    const a = 2 * Math.PI * p, c = [58, 94], pied = (ph) => [c[0] + 8 * Math.cos(ph), c[1] + 8 * Math.sin(ph)];
    return { hip: [44, 60], t: 32, fn: pied(a), ff: pied(a + Math.PI), hn: [80, 52],
      acc: [roue([34, 96], 12), roue([88, 96], 12), roue(c, 5), dalle([38, 64], [50, 64], 8), tube([44, 65], c), tube(c, [80, 54]), tube([80, 54], [88, 96]), tube([34, 96], c), poignee([80, 52])] };
  } },
};

const pt = (a) => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
const cercle = (c, r) => `M${(c[0] - r).toFixed(1)} ${c[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const trait = (a, b) => `M${pt(a)}L${pt(b)}`;

// matériel en traits simples (version 2D de secours)
function accEnTraits(a) {
  switch (a.k) {
    case 'dalle': case 'tube': case 'cable': case 'cable2d': return trait(a.a, a.b);
    case 'barre': return cercle(a.c, 6);
    case 'halt': return cercle(a.c, 3.5);
    case 'poignee': case 'fixe': return cercle(a.c, 2.5);
    case 'roue': case 'boule': return cercle(a.c, a.r);
    case 'tapis': return trait([26, SOL + 3], [96, SOL + 3]) + trait([90, SOL + 3], [97, 62]) + trait([97, 62], [84, 60]);
    default: return '';
  }
}

// Calcule le squelette à la phase p : articulations, matériel, et tracés SVG simples.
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
  const materiel = o.acc || [];
  const acc = materiel.map(accEnTraits).join('');
  return { loin, pres, acc, tete, materiel, hn3: o.hn3, hf3: o.hf3, joints: { hip, sh, hn, hf, fn, ff, coudeN, coudeF, genouN, genouF } };
}

export const duree = (nom) => (ANIMS[nom] || ANIMS.squat).t;
