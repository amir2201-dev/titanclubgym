'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAnimationFrame, useInView, useReducedMotion } from 'motion/react';
import { LEN, SOL, dessiner, duree } from '@/lib/figure.mjs';
import { chargerScene } from '@/lib/scene3d';

// Profil choisi par l'adhérent : 'H' (homme) ou 'F' (femme). Il décide du personnage affiché.
export const ProfilContext = createContext('H');

// Un seul chef d'orchestre pour tous les aperçus visibles : une boucle, une scène 3D partagée.
const actifs = new Set();
let scene = null, boucle = 0, dernier = 0, tour = 0;
function battre(now) {
  const dt = Math.min(now - dernier, 60) / 1000;
  dernier = now; tour += 1;
  const nombreux = actifs.size > 5; // beaucoup d'aperçus à l'écran : chacun est redessiné une image sur deux
  let i = 0;
  for (const f of actifs) {
    f.temps.current += dt;
    if (!nombreux || (i + tour) % 2 === 0) scene.rendre(f.ctx, f.anim, f.temps.current / duree(f.anim), f.sexe);
    i += 1;
  }
  boucle = actifs.size ? requestAnimationFrame(battre) : 0;
}
function lancer() {
  if (boucle || !actifs.size) return;
  dernier = performance.now();
  boucle = requestAnimationFrame(battre);
}

// Aperçu animé d'un exercice : un personnage en 3D répète le mouvement en boucle, avec son matériel.
// L'animation ne tourne que si l'aperçu est visible. Sans 3D disponible, on retombe sur un dessin en traits.
export default function Figure({ anim, className = '', pause = false, label }) {
  const sexe = useContext(ProfilContext);
  const box = useRef(null);
  const toile = useRef(null);
  const temps = useRef(0);
  const [mode, setMode] = useState('attente'); // attente | 3d | traits
  const visible = useInView(box, { margin: '80px' });
  const calme = useReducedMotion();

  useEffect(() => {
    let vivant = true;
    chargerScene()
      .then((s) => { scene = s; if (typeof window !== 'undefined') window.__titanScene = s; if (vivant) setMode('3d'); })
      .catch(() => { if (vivant) setMode('traits'); });
    return () => { vivant = false; };
  }, []);

  useEffect(() => { temps.current = 0; }, [anim]);

  useEffect(() => {
    if (mode !== '3d' || !toile.current) return;
    const c = toile.current;
    const cote = Math.min(384, Math.max(96, Math.round(c.clientWidth * Math.min(window.devicePixelRatio || 1, 2))));
    if (c.width !== cote) { c.width = cote; c.height = cote; }
    const f = { ctx: c.getContext('2d'), anim, sexe, temps };
    scene.rendre(f.ctx, anim, calme ? 0.25 : temps.current / duree(anim), sexe);
    if (!visible || pause || calme) return;
    actifs.add(f);
    lancer();
    return () => { actifs.delete(f); };
  }, [mode, anim, sexe, visible, pause, calme]);

  // ----- version de secours en traits -----
  const loin = useRef(null), pres = useRef(null), acc = useRef(null), tete = useRef(null);
  useAnimationFrame((_, delta) => {
    if (mode !== 'traits' || !visible || pause || calme) return;
    temps.current += Math.min(delta, 60) / 1000;
    const d = dessiner(anim, temps.current / duree(anim));
    loin.current?.setAttribute('d', d.loin);
    pres.current?.setAttribute('d', d.pres);
    acc.current?.setAttribute('d', d.acc);
    tete.current?.setAttribute('cx', d.tete[0].toFixed(1));
    tete.current?.setAttribute('cy', d.tete[1].toFixed(1));
  });
  const d0 = mode === 'traits' ? dessiner(anim, 0.25) : null;

  return (
    <span ref={box} className={`fig ${className}`} role="img" aria-label={label ? `Aperçu : ${label}` : 'Aperçu de l’exercice'}>
      {mode === '3d' && <canvas ref={toile} aria-hidden />}
      {d0 && (
        <svg viewBox="0 0 120 120" aria-hidden>
          <path className="fig-sol" d={`M10 ${SOL + 3.5}H110`} />
          <path className="fig-acc" ref={acc} d={d0.acc} />
          <path className="fig-loin" ref={loin} d={d0.loin} />
          <path className="fig-pres" ref={pres} d={d0.pres} />
          <circle className="fig-tete" ref={tete} cx={d0.tete[0].toFixed(1)} cy={d0.tete[1].toFixed(1)} r={LEN.tete} />
        </svg>
      )}
    </span>
  );
}
