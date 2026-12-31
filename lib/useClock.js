'use client';
import { useEffect, useState } from 'react';
import { HORAIRES, JOURS, PLANNING } from './data';

// L'heure n'est lue que dans le navigateur (après le premier rendu).
export function useClock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return now;
}

// tr = ce que rend useT() : le texte est écrit dans la langue choisie
export function openState(now, { t, heure }) {
  if (!now) return null;
  const h = HORAIRES[now.getDay()];
  const n = now.getHours() + now.getMinutes() / 60;
  const open = n >= h[0] && n < h[1];
  return {
    open,
    text: open
      ? t('Ouvert · jusqu’à {h}', { h: heure(h[1]) })
      : n < h[0] ? t('Fermé · ouvre à {h}', { h: heure(h[0]) }) : t('Fermé · ouvre demain'),
  };
}

// « quand », « cours » et « coach » restent en français : l'affichage les traduit.
export function nextClass(now) {
  if (!now) return null;
  const today = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  for (let off = 0; off < 8; off++) {
    const d = (today + off) % 7;
    for (const c of PLANNING[d] || []) {
      const [hh, mm] = c[0].split(':').map(Number);
      if (off > 0 || hh * 60 + mm > mins) {
        return {
          quand: off === 0 ? "Aujourd'hui" : off === 1 ? 'Demain' : JOURS[d],
          heure: c[0], cours: c[1], coach: c[2], spin: !!c[3],
        };
      }
    }
  }
  return null;
}
