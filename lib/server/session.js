import 'server-only';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'titan_session';
export const DUREE = 60 * 60 * 12; // 12 heures, en secondes

// Sans SESSION_SECRET, une clé aléatoire est créée au démarrage :
// les sessions restent sûres mais sont perdues à chaque redémarrage.
const SECRET = process.env.SESSION_SECRET || randomBytes(48).toString('base64url');

const signe = (corps) => createHmac('sha256', SECRET).update(corps).digest('base64url');

export function creerJeton(membre) {
  const corps = Buffer.from(JSON.stringify({ ...membre, exp: Math.floor(Date.now() / 1000) + DUREE })).toString('base64url');
  return `${corps}.${signe(corps)}`;
}

export function lireJeton(jeton) {
  if (typeof jeton !== 'string') return null;
  const [corps, sig] = jeton.split('.');
  if (!corps || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(signe(corps));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(corps, 'base64url').toString());
    if (!data.exp || data.exp < Date.now() / 1000) return null;
    return data;
  } catch {
    return null;
  }
}

export const optionsCookie = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: DUREE,
};
