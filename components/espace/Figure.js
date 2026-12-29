'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useInView, useReducedMotion } from 'motion/react';
import { peindre, reglages } from '@/lib/dessin2d.mjs';
import { duree } from '@/lib/figure.mjs';

// Profil choisi par l'adhérent : 'H' (homme) ou 'F' (femme). Il décide du personnage affiché.
export const ProfilContext = createContext('H');

// Un seul chef d'orchestre pour tous les aperçus visibles : une boucle d'animation pour toute la page.
const actifs = new Set();
let boucle = 0, dernier = 0, tour = 0;
function battre(now) {
  const dt = Math.min(now - dernier, 60) / 1000;
  dernier = now; tour += 1;
  const nombreux = actifs.size > 6; // beaucoup de vignettes à l'écran : chacune est redessinée une image sur deux
  let seul = false; // grand aperçu ouvert : lui seul est animé, les vignettes derrière attendent
  for (const f of actifs) if (f.prioritaire) seul = true;
  let i = 0;
  for (const f of actifs) {
    if (!seul || f.prioritaire) f.avancer(dt, f.prioritaire || !nombreux || (i + tour) % 2 === 0);
    i += 1;
  }
  boucle = actifs.size ? requestAnimationFrame(battre) : 0;
}
function inscrire(f) {
  actifs.add(f);
  if (!boucle) { dernier = performance.now(); boucle = requestAnimationFrame(battre); }
  return () => { actifs.delete(f); };
}

// Dessine le mouvement en continu dans le canevas « toile ». Le personnage est tracé en direct (lib/dessin2d.mjs),
// sans 3D du navigateur : c'est fluide partout. « commande » (objet modifiable) donne la vitesse et l'angle de vue.
function useDessin(toile, { anim, sexe, actif, calme, commande, prioritaire = false, cle }) {
  const temps = useRef(0);
  useEffect(() => { temps.current = 0; }, [anim]);
  useEffect(() => {
    const c = toile.current;
    if (!c) return;
    const cote = Math.min(820, Math.max(120, Math.round(c.clientWidth * Math.min(window.devicePixelRatio || 1, 2))));
    if (c.width !== cote) { c.width = cote; c.height = cote; }
    const ctx = c.getContext('2d');
    const tracer = () => peindre(ctx, cote, anim, calme ? 0.25 : temps.current / duree(anim), sexe, commande?.angle);
    tracer();
    if (calme) { commande && (commande.retracer = tracer); return; }
    if (!actif) return;
    return inscrire({ prioritaire, avancer: (dt, dessine) => { temps.current += dt * (commande?.vitesse ?? 1); if (dessine) tracer(); } });
  }, [toile, anim, sexe, actif, calme, commande, prioritaire, cle]);
}

// Aperçu animé d'un exercice : le personnage répète le mouvement en boucle, avec son matériel.
// loupe : un clic ouvre le grand aperçu (ralenti, rotation).
export default function Figure({ anim, className = '', pause = false, label, loupe = false }) {
  const sexe = useContext(ProfilContext);
  const box = useRef(null);
  const toile = useRef(null);
  const visible = useInView(box, { margin: '120px' });
  const calme = useReducedMotion();
  const [ouverte, setOuverte] = useState(false);

  useDessin(toile, { anim, sexe, actif: visible && !pause && !ouverte, calme, cle: visible });

  const Balise = loupe ? 'button' : 'span';
  return (
    <Balise
      ref={box}
      className={`fig ${className}${loupe ? ' fig-loupe' : ''}`}
      {...(loupe
        ? { type: 'button', onClick: () => setOuverte(true), 'aria-label': `Agrandir l’aperçu${label ? ` : ${label}` : ''}` }
        : { role: 'img', 'aria-label': label ? `Aperçu : ${label}` : 'Aperçu de l’exercice' })}
    >
      <canvas ref={toile} aria-hidden />
      {loupe && <i className="fig-plus" aria-hidden>⤢</i>}
      {ouverte && <Loupe anim={anim} label={label} sexe={sexe} onClose={() => setOuverte(false)} />}
    </Balise>
  );
}

const DEMI_TOUR = Math.PI;
// Grand aperçu : le mouvement au ralenti, et on tourne autour du personnage en glissant (souris ou doigt).
function Loupe({ anim, label, sexe, onClose }) {
  const calme = useReducedMotion();
  const depart = reglages(anim).vue;
  const [lent, setLent] = useState(true);
  const [angle, setAngle] = useState(depart);
  const commande = useRef({ vitesse: 0.45, angle: depart, retracer: null }).current;
  commande.vitesse = lent ? 0.45 : 1;
  commande.angle = angle;
  const toile = useRef(null);
  const prise = useRef(null);

  useDessin(toile, { anim, sexe, actif: true, calme, commande, prioritaire: true });
  useEffect(() => { commande.retracer?.(); }, [angle, commande]); // image fixe (animations réduites) : on la retrace quand l'angle change

  useEffect(() => {
    // tant que la loupe est ouverte, le clavier ne pilote pas la séance derrière ; les flèches font tourner
    const key = (e) => {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setAngle((a) => a - 0.2);
      if (e.key === 'ArrowRight') setAngle((a) => a + 0.2);
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [onClose]);

  const glisser = {
    onPointerDown: (e) => { prise.current = { x: e.clientX, a: angle }; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e) => { if (prise.current) setAngle(prise.current.a + (e.clientX - prise.current.x) * 0.012); },
    onPointerUp: () => { prise.current = null; },
    onPointerCancel: () => { prise.current = null; },
  };
  const VUES = [['Profil', 0], ['Trois-quarts', 0.6], ['Face', 1.45], ['Dos', DEMI_TOUR + 0.5]];
  const meme = (a) => Math.abs(((angle - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) < 0.03;

  return createPortal(
    <div className="loupe" data-lenis-prevent role="dialog" aria-modal="true" aria-label={label ? `Aperçu : ${label}` : 'Aperçu'} onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      <div className="loupe-in">
        <button className="sheet-x" onClick={onClose} aria-label="Fermer">✕</button>
        {label && <h3>{label}</h3>}
        <div className="loupe-vue" {...glisser}>
          <span className="fig fig-grand"><canvas ref={toile} aria-hidden /></span>
          <span className="loupe-aide">⇆ Glisse pour tourner autour</span>
        </div>
        <div className="loupe-cmd">
          <div className="chips" role="group" aria-label="Angle de vue">
            {VUES.map(([t, a]) => (
              <button key={t} className={meme(a) ? 'on' : ''} onClick={() => setAngle(a)}>{t}</button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Vitesse">
            <button className={lent ? 'on' : ''} aria-pressed={lent} onClick={() => setLent(true)}>Ralenti</button>
            <button className={!lent ? 'on' : ''} aria-pressed={!lent} onClick={() => setLent(false)}>Vitesse réelle</button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
