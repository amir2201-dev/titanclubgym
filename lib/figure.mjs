// Squelette des aperçus d'exercices.
// Chaque mouvement est décrit de profil (le personnage regarde vers la droite) dans un carré de 120 × 120 :
// position des hanches, inclinaison du buste, où vont les mains et les pieds, en fonction de la phase p (0 → 1, en boucle).
// Les coudes et les genoux sont calculés : comme de vraies charnières, le genou plie toujours vers l'avant de la jambe
// et le coude toujours vers l'arrière du bras. lib/personnage.mjs habille ce squelette, et lib/scene3d.js l'affiche en 3D sous n'importe quel angle.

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

// Articulation du milieu entre a et c. cote = +1 : genou (plie vers l'avant de la jambe) ; -1 : coude (vers l'arrière du bras).
export function plie(a, c, l1, l2, cote) {
  const dx = c[0] - a[0], dy = c[1] - a[1];
  const reel = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(Math.max(reel, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const le = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - le * le));
  const ux = dx / reel, uy = dy / reel;
  return [a[0] + ux * le + cote * uy * h, a[1] + uy * le - cote * ux * h];
}

// ----- matériel -----
// dalle : planche épaisse (banc, siège, dossier, plateau)   tube : barre de cadre, à une ou plusieurs profondeurs z
// cable : câble fin   barre : barre chargée tenue à deux mains   halt : haltères   poignee : barre courte tenue à deux mains
// roue : roue de vélo   fixe : barre de traction   tapis : tapis de course   boule : petit coussin rond
const dalle = (a, b, larg = 15) => ({ k: 'dalle', a, b, larg });
const tube = (a, b, zs = [0]) => ({ k: 'tube', a, b, zs });
const cable = (a, b) => ({ k: 'cable', a, b });
const barre = (c) => ({ k: 'barre', c });
const halt = () => ({ k: 'halt' });
const poignee = (c) => ({ k: 'poignee', c });
const roue = (c, r) => ({ k: 'roue', c, r });
const fixe = (c) => ({ k: 'fixe', c });
const boule = (c, r) => ({ k: 'boule', c, r });
const TAPIS = { k: 'tapis' };
const COTES = [-10, 10]; // deux montants, un de chaque côté

const PIEDS = { fn: [63, SOL], ff: [57, SOL] };
const DEBOUT = [60, 62];
const BRAS = LEN.bras + LEN.avant - 0.5; // bras tendu

// course, marche, sprint : les deux jambes tournent en opposition
// haut : hauteur des hanches, choisie pour que la jambe d'appui soit presque tendue
const foulee = (amp, leve, penche, saut, bras, haut, acc) => (p) => {
  const a = 2 * Math.PI * p;
  const hip = [60, haut - saut * Math.abs(Math.cos(a))];
  const s = epaule(hip, penche);
  const pied = (ph) => [60 + amp * Math.sin(ph), SOL - leve * Math.max(0, Math.cos(ph))];
  return {
    hip, t: penche, acc,
    fn: pied(a), ff: pied(a + Math.PI),
    hn: add(s, [7 - bras * Math.sin(a), 19]), hf: add(s, [7 + bras * Math.sin(a), 19]),
  };
};

// position en appui sur les mains, bras tendus (pompes, mountain climbers, burpees)
const APPUI = { hip: [62, 88], t: 66, hn: [91, 106.5], fn: [20, 106] };

export const ANIMS = {
  squat: { t: 2.6, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [50, 84], k), t = lerp(3, 34, k), s = epaule(hip, t);
    return { hip, t, ...PIEDS, hn: mix(add(s, [2, BRAS]), add(s, [30, 3]), k) };
  } },
  squatBarre: { t: 3, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [50, 84], k), t = lerp(4, 32, k), s = epaule(hip, t);
    return { hip, t, ...PIEDS, hn: add(s, [1, -1]), acc: [barre(add(s, [-3, -2]))] };
  } },
  presse: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [46, 96], foot = mix([74, 72], [83, 71], k), s = epaule(hip, -30);
    return { hip, t: -30, fn: foot, ff: foot, hn: add(s, [14, 24]),
      acc: [dalle([51, 102], [29, 64]), dalle([40, 103], [62, 103]), dalle(add(foot, [3, -14]), add(foot, [8, 9]), 22), tube([52, 106], [100, 80], COTES), tube([40, 106], [40, SOL + 3], COTES)] };
  } },
  pressePecs: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [44, 86], s = epaule(hip, -5), h = mix(add(s, [10, 6]), add(s, [30, 2]), k);
    return { hip, t: -5, fn: [64, SOL], ff: [60, SOL], hn: h,
      acc: [dalle([36, 92], [58, 92]), dalle([37, 90], [34, 50]), poignee(h), tube([46, 93], [46, SOL + 3]), tube(h, [72, 30], [-14, 14]), tube([72, 30], [40, 30], [-14, 14]), tube([40, 30], [40, SOL + 3], [-14, 14])] };
  } },
  couche: { t: 2.8, f: (p) => {
    const k = osc(p), h = mix([44, 51.5], [45, 71], k);
    return { hip: [72, 82], t: 270, fn: [90, SOL], ff: [86, SOL], hn: h,
      acc: [dalle([24, 89], [78, 89]), tube([32, 90], [32, SOL + 3], [-6, 6]), tube([72, 90], [72, SOL + 3], [-6, 6]), tube([38, 48], [38, SOL + 3], [-19, 19]), barre(h)] };
  } },
  incline: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [58, 92], s = epaule(hip, -50), h = mix(add(s, [9, -29]), add(s, [11, -2]), k);
    return { hip, t: -50, fn: [80, SOL], ff: [76, SOL], hn: h,
      acc: [dalle([64, 98], [28, 68]), dalle([57, 98], [75, 98]), tube([64, 99], [64, SOL + 3], [-6, 6]), tube([36, 76], [36, SOL + 3], [-6, 6]), halt()] };
  } },
  ecarte: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [56, 62], s = epaule(hip, 8), h = mix([50, 50], [86, 46], k);
    // vus de face : les bras partent écartés sur les côtés et se rejoignent devant
    const h3 = mix(add(s, [1, 3]), add(s, [27, 9]), k), ecart = lerp(29, -8, k);
    return { hip, t: 8, fn: [64, SOL], ff: [50, SOL], hn: h, hn3: [h3[0], h3[1], ecart], hf3: [h3[0], h3[1], ecart],
      acc: [tube([36, 8], [36, SOL + 3], [-46, 46]), { k: 'cable3', a: [36, 22, 46], b: 'hn' }, { k: 'cable3', a: [36, 22, -46], b: 'hf' }] };
  } },
  tirageHaut: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [52, 88], s = epaule(hip, -6), h = mix(add(s, [8, -29.5]), add(s, [10, -4]), k);
    return { hip, t: -6, fn: [70, SOL], ff: [66, SOL], hn: h,
      acc: [dalle([44, 94], [64, 94]), tube([54, 95], [54, SOL + 3]), cable(h, [60, 6]), tube([30, 6], [70, 6]), tube([30, 6], [30, SOL + 3]), poignee(h)] };
  } },
  traction: { t: 3, f: (p) => {
    const k = osc(p), s = mix([60, 44.5], [60, 24], k), hip = add(s, [-3, 30]), foot = add(hip, [-12, 31]);
    return { hip, sh: s, fn: foot, ff: add(foot, [-3, 0]), hn: [60, 14], acc: [fixe([60, 13])] };
  } },
  rowingBarre: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [50, 66], s = epaule(hip, 58), h = mix(add(s, [0, BRAS]), add(s, [-10, 14]), k);
    return { hip, t: 58, fn: [56, SOL], ff: [50, SOL], hn: h, tete: -35, acc: [barre(h)] };
  } },
  tirageBas: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [44, 92], t = lerp(12, -8, k), h = mix([80, 66], [56, 70], k);
    return { hip, t, fn: [86, 90], ff: [86, 90], hn: h,
      acc: [dalle([32, 98], [72, 98]), tube([40, 99], [40, SOL + 3], [-6, 6]), dalle([89, 80], [89, 100], 22), cable([106, 66], h), tube([106, 30], [106, SOL + 3], COTES), poignee(h)] };
  } },
  facePull: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [56, 62], h = mix([84, 34], [64, 29], k);
    return { hip, t: -4, fn: [64, SOL], ff: [50, SOL], hn: h, acc: [cable([108, 32], h), tube([108, 8], [108, SOL + 3], COTES), poignee(h)] };
  } },
  curl: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [3, 30]), add(s, [11, -2]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [barre(h)] };
  } },
  curlHalteres: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [3, 30]), add(s, [11, -2]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [halt()] };
  } },
  triceps: { t: 2.4, f: (p) => {
    const k = osc(p), hip = [56, 62], s = epaule(hip, 10), h = mix(add(s, [15, 8]), add(s, [6, 30]), k);
    return { hip, t: 10, fn: [62, SOL], ff: [52, SOL], hn: h, acc: [cable(h, [h[0] + 2, 6]), tube([62, 6], [92, 6]), tube([92, 6], [92, SOL + 3], COTES), poignee(h)] };
  } },
  dips: { t: 2.8, f: (p) => {
    const k = osc(p), s = mix([59, 33.5], [53, 51], k), hip = add(s, [-4, 29.7]), foot = add(hip, [-15, 26]);
    return { hip, sh: s, fn: foot, ff: add(foot, [-3, 0]), hn: [60, 64],
      acc: [tube([46, 66], [76, 66], [-13, 13]), tube([74, 66], [74, SOL + 3], [-13, 13])] };
  } },
  epaulesAssis: { t: 2.6, f: (p) => {
    const k = osc(p), hip = [50, 88], s = epaule(hip, -3), h = mix(add(s, [6, -3]), add(s, [3, -30.5]), k);
    return { hip, t: -3, fn: [70, SOL], ff: [66, SOL], hn: h,
      acc: [dalle([42, 94], [62, 94]), dalle([43, 92], [41, 54]), tube([52, 95], [52, SOL + 3]), halt()] };
  } },
  epaulesDebout: { t: 2.6, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 0), h = mix(add(s, [6, -3]), add(s, [3, -30.5]), k);
    return { hip: DEBOUT, t: 0, ...PIEDS, hn: h, acc: [halt()] };
  } },
  laterales: { t: 2.4, f: (p) => {
    const k = osc(p), s = epaule(DEBOUT, 2), h = mix(add(s, [3, 27]), add(s, [25, 4]), k);
    // les bras montent sur les côtés jusqu'à l'horizontale
    const ang = lerp(8, 86, k) * RAD;
    return { hip: DEBOUT, t: 2, ...PIEDS, hn: h, hn3: [s[0] + 3, s[1] + Math.cos(ang) * 30, Math.sin(ang) * 30], hf3: [s[0] + 3, s[1] + Math.cos(ang) * 30, Math.sin(ang) * 30], acc: [halt()] };
  } },
  legCurl: { t: 2.6, f: (p) => {
    const k = osc(p), foot = mix([88, 84], [62, 104], k);
    return { hip: [44, 82], t: -14, fn: foot, ff: foot, hn: [47, 82],
      acc: [dalle([36, 88], [68, 88]), dalle([37, 86], [29, 50]), tube([46, 89], [46, SOL + 3], [-6, 6]), boule(add(foot, [3, -4]), 3)] };
  } },
  hipThrust: { t: 2.8, f: (p) => {
    const k = osc(p), hip = mix([60, 94], [62, 77], k);
    return { hip, sh: [34, 76], fn: [86, SOL], ff: [82, SOL], hn: add(hip, [-1, -9]),
      acc: [dalle([12, 82], [36, 82], 34), tube([16, 83], [16, SOL + 3], [-14, 14]), tube([34, 83], [34, SOL + 3], [-14, 14]), barre(add(hip, [1, -9]))] };
  } },
  souleve: { t: 3, f: (p) => {
    const k = osc(p), hip = mix(DEBOUT, [52, 64], k), t = lerp(4, 76, k), h = add(epaule(hip, t), [0, BRAS]);
    return { hip, t, fn: [62, SOL], ff: [58, SOL], hn: h, tete: -30 * k, acc: [barre(h)] };
  } },
  fentes: { t: 2.8, f: (p) => {
    const k = osc(p), hip = mix([58, 66], [58, 81], k), s = epaule(hip, 2), h = add(s, [2, BRAS]);
    return { hip, t: 2, fn: [76, SOL], ff: [36, SOL], hn: h, acc: [halt()] };
  } },
  mollets: { t: 1.8, f: (p) => {
    const k = osc(p), hip = [60, 62 - 5 * k], h = add(epaule(hip, 0), [2, BRAS]);
    return { hip, t: 0, fn: [62, SOL - 5 * k], ff: [58, SOL - 5 * k], hn: h, acc: [halt()] };
  } },
  crunch: { t: 2.2, f: (p) => {
    const k = osc(p), hip = [68, 102], t = lerp(272, 300, k), s = epaule(hip, t);
    return { hip, t, fn: [92, 106], ff: [90, 106], hn: add(s, dir(t, 10)) };
  } },
  releves: { t: 2.8, f: (p) => {
    const k = osc(p), hip = [56, 102], foot = add(hip, dir(lerp(88, 8, k), 45.5));
    return { hip, t: 270, fn: foot, ff: foot, hn: [56, 104] };
  } },
  twist: { t: 2, f: (p) => {
    const hip = [58, 102], s = epaule(hip, 322);
    return { hip, t: 322, fn: [90, 96], ff: [88, 96], hn: mix(add(s, [22, 10]), add(s, [9, 16]), osc(p)) };
  } },
  planche: { t: 3.2, f: (p) => {
    const k = osc(p);
    return { hip: [66, 92 - 1.5 * k], t: 85, fn: [22, 106], ff: [22, 106], hn: [111, 105] };
  } },
  plancheCote: { t: 3.2, f: (p) => {
    const k = osc(p), hip = [62, 88.5 - k], s = epaule(hip, 65);
    return { hip, t: 65, fn: [22, 106], ff: [24, 106], hn: [89.5, 105.5], hf: add(s, [2, -30]) };
  } },
  pompes: { t: 2.2, f: (p) => {
    const k = osc(p);
    return { hip: mix(APPUI.hip, [63, 97], k), t: lerp(APPUI.t, 84, k), fn: APPUI.fn, ff: APPUI.fn, hn: APPUI.hn };
  } },
  climbers: { t: 1.0, f: (p) => {
    // un genou vient vers la poitrine pendant que l'autre jambe repart : le pied se soulève au milieu du trajet
    const pied = (k) => [lerp(20, 60, k) - 10 * Math.sin(Math.PI * k), lerp(106, 104, k) - 17 * Math.sin(Math.PI * k)];
    const k = osc(p);
    return { hip: APPUI.hip, t: APPUI.t, hn: APPUI.hn, fn: pied(k), ff: pied(1 - k) };
  } },
  burpees: { t: 3.2, f: (p) => {
    const A = { hip: [60, 62], t: 3, hn: [62, 62], fn: [62, SOL] };
    const B = { hip: [60, 92], t: 55, hn: [88, 105], fn: [64, SOL] };
    const etapes = [A, B, APPUI, B, A], x = p * 4, i = Math.min(3, Math.floor(x)), k = osc((x - i) / 2);
    const a = etapes[i], b = etapes[i + 1];
    const fn = mix(a.fn, b.fn, k);
    return { hip: mix(a.hip, b.hip, k), t: lerp(a.t, b.t, k), hn: mix(a.hn, b.hn, k), fn, ff: fn };
  } },
  marche: { t: 1.3, f: foulee(9, 5, 2, 0.5, 5, 63.4) },
  course: { t: 0.9, f: foulee(12, 13, 7, 1.6, 9, 64.6) },
  sprint: { t: 0.6, f: foulee(13, 19, 13, 2, 12, 65) },
  // les mêmes, sur tapis de course
  tapisMarche: { t: 1.3, f: foulee(9, 5, 2, 0.5, 5, 63.4, [TAPIS]) },
  tapisCourse: { t: 0.9, f: foulee(12, 13, 7, 1.6, 9, 64.6, [TAPIS]) },
  tapisSprint: { t: 0.6, f: foulee(13, 19, 13, 2, 12, 65, [TAPIS]) },
  corde: { t: 0.55, f: (p) => {
    const k = osc(p), hip = [60, 63 - 5 * k], s = epaule(hip, 0), a = 2 * Math.PI * p;
    return { hip, t: 0, fn: [62, SOL - 5 * k], ff: [58, SOL - 5 * k], hn: add(s, [9 + 2 * Math.cos(a), 22 + 2 * Math.sin(a)]) };
  } },
  velo: { t: 1.2, f: (p) => {
    const a = 2 * Math.PI * p, c = [58, 94], pied = (ph) => [c[0] + 8 * Math.cos(ph), c[1] + 8 * Math.sin(ph)];
    return { hip: [44, 60], t: 32, fn: pied(a), ff: pied(a + Math.PI), hn: [80, 52],
      acc: [roue([34, 96], 12), roue([88, 96], 12), roue(c, 5), dalle([38, 64], [50, 64], 8), tube([44, 65], c), tube(c, [80, 54]), tube([80, 54], [88, 96]), tube([34, 96], c), poignee([80, 52])] };
  } },
};

// Réglages de mise en scène par mouvement.
//   vue : angle de départ autour du personnage (0 = profil, 1,57 = face)
//   mains / pieds : écartement en plus de la largeur des épaules / des hanches
//   coudes / genoux : de combien ils s'ouvrent vers l'extérieur
const BASE = { vue: 0.6, mains: 0, pieds: 2.5, coudes: 3, genoux: 2 };
const REGLAGES = {
  squat: { vue: 0.8, pieds: 5, genoux: 6 }, squatBarre: { vue: 0.8, pieds: 5, genoux: 6, mains: 7, coudes: 6 },
  presse: { vue: 0.45, pieds: 3, genoux: 4 }, pressePecs: { vue: 0.7, mains: 3, coudes: 11 },
  couche: { vue: 0.55, mains: 8, coudes: 13, pieds: 6 }, incline: { vue: 0.6, mains: 2, coudes: 12, pieds: 6 },
  ecarte: { vue: 1.15 }, tirageHaut: { vue: 0.95, mains: 9, coudes: 10 }, traction: { vue: 0.9, mains: 7, coudes: 9, pieds: 0 },
  rowingBarre: { vue: 0.6, mains: 3, coudes: 6, pieds: 4 }, tirageBas: { vue: 0.5, coudes: 4 }, facePull: { vue: 0.8, mains: 2, coudes: 13 },
  curl: { vue: 0.95, mains: 2, coudes: 1 }, curlHalteres: { vue: 0.95, coudes: 1 }, triceps: { vue: 0.75, mains: -2, coudes: 1 },
  dips: { vue: 0.7, mains: 2, coudes: 3, pieds: 0 }, epaulesAssis: { vue: 1.05, mains: 5, coudes: 14 }, epaulesDebout: { vue: 1.05, mains: 5, coudes: 14 },
  laterales: { vue: 1.2 }, legCurl: { vue: 0.45 }, hipThrust: { vue: 0.45, pieds: 4, genoux: 4, mains: 6 },
  souleve: { vue: 0.6, mains: 3, pieds: 3 }, fentes: { vue: 0.5, pieds: 1.5 }, mollets: { vue: 0.6 },
  crunch: { vue: 0.4, coudes: 9, pieds: 3 }, releves: { vue: 0.4, pieds: 0, mains: 3 }, twist: { vue: 0.5, mains: -7 },
  planche: { vue: 0.35, mains: -2 }, plancheCote: { vue: 0.35, pieds: 0 }, pompes: { vue: 0.4, mains: 5, coudes: 6, pieds: 1 },
  climbers: { vue: 0.35, mains: 2, pieds: 1 }, burpees: { vue: 0.45, mains: 2 }, velo: { vue: 0.5, mains: 4, pieds: 1 },
  marche: { vue: 0.5, pieds: 0.5 }, course: { vue: 0.5, pieds: 0.5 }, sprint: { vue: 0.5, pieds: 0.5 },
  tapisMarche: { vue: 0.5, pieds: 0.5 }, tapisCourse: { vue: 0.5, pieds: 0.5 }, tapisSprint: { vue: 0.5, pieds: 0.5 }, corde: { vue: 0.8, mains: 4 },
};
export const reglages = (nom) => ({ ...BASE, ...(REGLAGES[nom] || {}) });

// Calcule le squelette de profil à la phase p.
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
  const coudeN = plie(sh, hn, LEN.bras, LEN.avant, -1), coudeF = plie(sh, hf, LEN.bras, LEN.avant, -1);
  const genouN = plie(hip, fn, LEN.cuisse, LEN.tibia, 1), genouF = plie(hip, ff, LEN.cuisse, LEN.tibia, 1);
  // un genou ne passe jamais sous le sol
  for (const g of [genouN, genouF]) g[1] = Math.min(g[1], SOL - 2);
  return { tete, materiel: o.acc || [], hn3: o.hn3, hf3: o.hf3, joints: { hip, sh, hn, hf, fn, ff, coudeN, coudeF, genouN, genouF } };
}

export const duree = (nom) => (ANIMS[nom] || ANIMS.squat).t;
