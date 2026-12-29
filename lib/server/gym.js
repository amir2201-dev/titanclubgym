import 'server-only';

// La feuille Google de la salle (abonnements). Appelée uniquement depuis le serveur.
const API =
  process.env.TITAN_API ||
  'https://script.google.com/macros/s/AKfycbyt56u2HUtAJTviFnZtKDQl84ptS6kN2oiDFj_OlhzvOhfBe-aZ_NZDiytrxHHjx7fKqQ/exec';

export async function chercherAbonnement(mat, nom) {
  const url = `${API}?api=abo&mat=${encodeURIComponent(mat)}&nom=${encodeURIComponent(nom)}`;
  const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`gym api ${r.status}`);
  return r.json();
}

// Limite les essais : 6 erreurs par adresse ou par matricule, puis 10 minutes d'attente.
const MAX = 6;
const FENETRE = 10 * 60 * 1000;
const essais = new Map();

export function bloque(cle) {
  const e = essais.get(cle);
  if (!e) return false;
  if (Date.now() > e.fin) { essais.delete(cle); return false; }
  return e.n >= MAX;
}

export function noterEchec(cle) {
  const e = essais.get(cle);
  if (!e || Date.now() > e.fin) essais.set(cle, { n: 1, fin: Date.now() + FENETRE });
  else e.n += 1;
  if (essais.size > 5000) for (const [k, v] of essais) if (Date.now() > v.fin) essais.delete(k);
}

export const oublier = (cle) => essais.delete(cle);
