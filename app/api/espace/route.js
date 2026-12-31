import { cookies } from 'next/headers';
import { PROGRAMMES } from '@/lib/server/programmes';
import { traduire } from '@/lib/server/programmes-langues';
import { COOKIE, lireJeton } from '@/lib/server/session';

// Les programmes ne sortent du serveur que pour un adhérent connecté.
export async function GET(request) {
  const membre = lireJeton((await cookies()).get(COOKIE)?.value);
  if (!membre) return Response.json({ ok: false }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  return Response.json(
    { ok: true, membre: { nom: membre.nom, mat: membre.mat }, abo: membre.abo, programmes: traduire(PROGRAMMES, new URL(request.url).searchParams.get('lang')) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
