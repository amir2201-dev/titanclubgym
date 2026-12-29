// Diagnostic des aperçus 3D : le navigateur signale si la 3D a démarré ou pourquoi elle a échoué.
// Inactif par défaut. Ne s'active qu'avec TITAN_DIAG=1 (fichier .env.local), pour dépanner en local.
export async function POST(request) {
  if (process.env.TITAN_DIAG !== '1') return new Response(null, { status: 204 });
  let texte = '';
  try { texte = (await request.text()).slice(0, 600); } catch {}
  console.log(`[diag ${new Date().toLocaleTimeString('fr-FR')}] ${texte}`);
  return new Response(null, { status: 204 });
}
