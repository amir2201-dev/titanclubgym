'use client';
import { useEffect, useRef } from 'react';
import { useAnimationFrame, useInView, useReducedMotion } from 'motion/react';
import { LEN, SOL, dessiner, duree } from '@/lib/figure.mjs';

// Aperçu animé d'un exercice : un personnage qui répète le mouvement en boucle.
// L'animation ne tourne que lorsque l'aperçu est visible à l'écran.
export default function Figure({ anim, className = '', pause = false, label }) {
  const box = useRef(null);
  const loin = useRef(null);
  const pres = useRef(null);
  const acc = useRef(null);
  const tete = useRef(null);
  const visible = useInView(box, { margin: '60px' });
  const calme = useReducedMotion();
  const temps = useRef(0);

  const poser = (p) => {
    const d = dessiner(anim, p);
    loin.current?.setAttribute('d', d.loin);
    pres.current?.setAttribute('d', d.pres);
    acc.current?.setAttribute('d', d.acc);
    tete.current?.setAttribute('cx', d.tete[0].toFixed(1));
    tete.current?.setAttribute('cy', d.tete[1].toFixed(1));
  };

  useEffect(() => { temps.current = 0; poser(calme ? 0.25 : 0); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [anim, calme]);

  useAnimationFrame((_, delta) => {
    if (!visible || pause || calme) return;
    temps.current += Math.min(delta, 60) / 1000;
    poser(temps.current / duree(anim));
  });

  const d0 = dessiner(anim, 0);
  return (
    <span ref={box} className={`fig ${className}`} role="img" aria-label={label ? `Aperçu : ${label}` : 'Aperçu de l’exercice'}>
      <svg viewBox="0 0 120 120" aria-hidden>
        <path className="fig-sol" d={`M10 ${SOL + 3.5}H110`} />
        <path className="fig-acc" ref={acc} d={d0.acc} />
        <path className="fig-loin" ref={loin} d={d0.loin} />
        <path className="fig-pres" ref={pres} d={d0.pres} />
        <circle className="fig-tete" ref={tete} cx={d0.tete[0].toFixed(1)} cy={d0.tete[1].toFixed(1)} r={LEN.tete} />
      </svg>
    </span>
  );
}
