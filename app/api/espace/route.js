import { cookies } from 'next/headers';
import { PROGRAMMES } from '@/lib/server/programmes';
import { COOKIE, lireJeton } from '@/lib/server/session';

// Les programmes ne sortent du serveur que pour un adhérent connecté.
export async function GET() {
  const membre = lireJeton((await cookies()).get(COOKIE)?.value);
  if (!membre) return Response.json({ ok: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  return Response.json(
    { ok: true, membre: { nom: membre.nom, mat: membre.mat }, abo: membre.abo, programmes: PROGRAMMES },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
