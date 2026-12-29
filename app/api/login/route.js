import { cookies } from 'next/headers';
import { bloque, chercherAbonnement, noterEchec, oublier } from '@/lib/server/gym';
import { COOKIE, creerJeton, optionsCookie } from '@/lib/server/session';

const non = (msg, status) => Response.json({ ok: false, msg }, { status });

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return non('Demande invalide.', 400); }

  const mat = String(body?.mat ?? '').trim();
  const nom = String(body?.nom ?? '').trim();
  if (!/^\d{1,8}$/.test(mat) || nom.length < 2 || nom.length > 40) {
    return non('Écris ton matricule (chiffres) et ton nom.', 400);
  }

  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const cles = [`ip:${ip}`, `mat:${mat}`];
  if (cles.some(bloque)) return non('Trop d’essais. Réessaie dans 10 minutes ou demande à la réception.', 429);

  // Compte d'essai : actif seulement si TITAN_TEST_LOGIN="matricule:nom" est défini (fichier .env.local).
  const [tMat, tNom] = (process.env.TITAN_TEST_LOGIN || '').split(':');
  const essai = tMat && tNom && mat === tMat && nom.toLowerCase() === tNom.toLowerCase();

  let d;
  if (essai) d = { ok: true, jours: 18, actif: true, formule: 'Compte d’essai', debut: '—', fin: '—' };
  else try { d = await chercherAbonnement(mat, nom); } catch { return non('La salle ne répond pas. Réessaie dans un instant.', 502); }

  if (!d?.ok) {
    cles.forEach(noterEchec);
    return non(
      d?.msg === 'introuvable' || !d?.msg
        ? 'Abonnement introuvable. Vérifie ton matricule et ton nom, ou demande à la réception.'
        : String(d.msg).slice(0, 200),
      401,
    );
  }

  cles.forEach(oublier);
  const abo = {
    jours: Number(d.jours) || 0,
    actif: !!d.actif,
    formule: String(d.formule ?? ''),
    debut: String(d.debut ?? ''),
    fin: String(d.fin ?? ''),
  };
  // cookie « secure » dès que le site est servi en https (toujours le cas en ligne)
  const https = request.headers.get('x-forwarded-proto') === 'https' || new URL(request.url).protocol === 'https:';
  (await cookies()).set(COOKIE, creerJeton({ mat, nom, abo }), { ...optionsCookie, secure: https });
  return Response.json({ ok: true, abo });
}
