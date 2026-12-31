'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';

// « ready » passe à vrai quand l'écran de chargement s'en va : le hero lance alors son entrée.
export const ReadyContext = createContext(true);
export const useReady = () => useContext(ReadyContext);

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Écran d'ouverture : le casque du logo se remplit de bas en haut, puis le site apparaît.
// Première visite : environ 2,5 s. Visites suivantes dans le même onglet : environ 1 s.
export default function Loader({ onDone }) {
  const p = useMotionValue(0);
  const [full, setFull] = useState(false);
  const pct = useRef(null);
  const reste = useTransform(p, (v) => (1 - v) * 100);
  const clip = useMotionTemplate`inset(${reste}% 0 0 0)`;
  const niveau = useMotionTemplate`${reste}%`;

  useMotionValueEvent(p, 'change', (v) => {
    if (pct.current) pct.current.textContent = String(Math.round(v * 100)).padStart(3, '0');
  });

  useEffect(() => {
    let vivant = true;
    let vu = false;
    try { vu = !!sessionStorage.getItem('titanVu'); } catch {}
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // le temps déjà passé avant que la page s'anime est déduit, pour ne pas faire attendre plus que prévu
    const deja = performance.now() / 1000;
    const duree = calme ? 0.4 : vu ? Math.max(0.45, 0.9 - deja) : Math.max(1.3, 2.4 - deja);

    // la page (photos du haut, polices) doit avoir fini de charger avant d'ouvrir
    const pret = new Promise((res) => {
      if (document.readyState === 'complete') res();
      else { window.addEventListener('load', res, { once: true }); setTimeout(res, 5000); }
    });

    (async () => {
      await animate(p, 0.86, { duration: duree * 0.8, ease: [0.3, 0, 0.3, 1] });
      await pret;
      await animate(p, 1, { duration: duree * 0.2 + 0.12, ease: 'easeOut' });
      if (!vivant) return;
      setFull(true);
      try { sessionStorage.setItem('titanVu', '1'); } catch {}
      await pause(calme ? 0 : vu ? 200 : 380);
      if (vivant) onDone();
    })();

    return () => { vivant = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className={`loader-screen${full ? ' full' : ''}`}
      data-lenis-prevent
      dir="ltr"
      role="status"
      aria-label="Chargement du site"
      style={{ '--p': p }}
      exit={{ y: '-100%' }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <link rel="preload" as="image" href="/img/casque-plein.png" />
      <link rel="preload" as="image" href="/img/casque-trait.png" />

      <div className="ld-helm" aria-hidden>
        <div className="ld-body">
          <motion.span className="ld-fill" style={{ clipPath: clip }} />
          <motion.i className="ld-level" style={{ top: niveau }} />
        </div>
        <span className="ld-trait" />
      </div>

      <div className="ld-word" aria-hidden>TITAN<small>CLUB GYM</small></div>
      <div className="ld-meter" aria-hidden><b ref={pct}>000</b><span>%</span></div>
      <div className="ld-bar" aria-hidden><motion.i style={{ scaleX: p }} /></div>
    </motion.div>
  );
}
