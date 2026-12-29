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

export function openState(now) {
  if (!now) return null;
  const h = HORAIRES[now.getDay()];
  const t = now.getHours() + now.getMinutes() / 60;
  const open = t >= h[0] && t < h[1];
  return {
    open,
    text: open ? `Ouvert · jusqu’à ${h[1]}h` : `Fermé · ouvre ${t < h[0] ? `à ${h[0]}h` : 'demain'}`,
  };
}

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
