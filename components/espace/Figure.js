'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useInView, useReducedMotion } from 'motion/react';
import APERCUS from '@/lib/apercus.json';
import { duree } from '@/lib/figure.mjs';

// Profil choisi par l'adhérent : 'H' (homme) ou 'F' (femme). Il décide du personnage affiché.
export const ProfilContext = createContext('H');

// Les aperçus sont des planches d'images fabriquées à l'avance (npm run apercus) : le personnage y est dessiné
// image par image. Ici on fait simplement défiler ces images, donc aucun besoin de 3D dans le navigateur.

// Un seul chef d'orchestre pour tous les aperçus visibles.
const actifs = new Set();
let boucle = 0, dernier = 0;
function battre(now) {
  const dt = Math.min(now - dernier, 60) / 1000;
  dernier = now;
  for (const f of actifs) f(dt);
  boucle = actifs.size ? requestAnimationFrame(battre) : 0;
}
function inscrire(f) {
  actifs.add(f);
  if (!boucle) { dernier = performance.now(); boucle = requestAnimationFrame(battre); }
  return () => { actifs.delete(f); };
}

// numéro de l'image à montrer au temps donné. « ar » : aller puis retour ; sinon boucle.
function numero(meta, n, temps) {
  const u = (((temps / meta.t) % 1) + 1) % 1;
  if (meta.mode === 'ar') return Math.round((u < 0.5 ? u * 2 : (1 - u) * 2) * (n - 1));
  return Math.floor(u * n) % n;
}
function montrer(el, i, cols, rows) {
  el.style.backgroundPosition = `${cols > 1 ? ((i % cols) / (cols - 1)) * 100 : 0}% ${rows > 1 ? (Math.floor(i / cols) / (rows - 1)) * 100 : 0}%`;
}

// Fait défiler une planche dans l'élément « ref ». vitesse est lue à chaque image (objet modifiable).
function usePlanche(ref, { meta, n, cols, actif, calme, reglages, cle }) {
  const temps = useRef(0);
  useEffect(() => { temps.current = 0; }, [cle]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !meta) return;
    const rows = Math.ceil(n / cols);
    let der = -1;
    const poser = () => {
      const i = calme ? Math.round((n - 1) * (meta.mode === 'ar' ? 1 : 0.25)) : numero(meta, n, temps.current);
      if (i !== der) { der = i; montrer(el, i, cols, rows); }
    };
    poser();
    if (!actif || calme) return;
    return inscrire((dt) => { temps.current += dt * (reglages?.vitesse ?? 1); poser(); });
  }, [ref, meta, n, cols, actif, calme, reglages, cle]);
}

// Aperçu animé d'un exercice : le personnage répète le mouvement en boucle, avec son matériel.
// taille : 's' (vignette) ou 'm' (lecteur). loupe : un clic ouvre le grand aperçu.
export default function Figure({ anim, className = '', pause = false, label, loupe = false, taille = 's' }) {
  const sexe = useContext(ProfilContext);
  const meta = APERCUS[anim];
  const box = useRef(null);
  const img = useRef(null);
  const visible = useInView(box, { margin: '160px' });
  const calme = useReducedMotion();
  const [vu, setVu] = useState(false); // l'image n'est téléchargée que lorsque l'aperçu approche de l'écran
  const [ouverte, setOuverte] = useState(false);
  useEffect(() => { if (visible) setVu(true); }, [visible]);

  usePlanche(img, { meta, n: meta?.n, cols: meta?.cols, actif: vu && visible && !pause, calme, cle: `${anim}-${sexe}-${vu}` });

  const Balise = loupe ? 'button' : 'span';
  return (
    <Balise
      ref={box}
      className={`fig ${className}${loupe ? ' fig-loupe' : ''}`}
      {...(loupe
        ? { type: 'button', onClick: () => setOuverte(true), 'aria-label': `Agrandir l’aperçu${label ? ` : ${label}` : ''}` }
        : { role: 'img', 'aria-label': label ? `Aperçu : ${label}` : 'Aperçu de l’exercice' })}
    >
      {meta && (
        <i
          ref={img}
          className="fig-img"
          style={{
            backgroundImage: vu ? `url(/apercus/${anim}-${sexe}-${taille}.webp)` : undefined,
            backgroundSize: `${meta.cols * 100}% ${Math.ceil(meta.n / meta.cols) * 100}%`,
          }}
        />
      )}
      {loupe && <i className="fig-plus" aria-hidden>⤢</i>}
      {ouverte && <Loupe anim={anim} label={label} sexe={sexe} onClose={() => setOuverte(false)} />}
    </Balise>
  );
}

const VUES = [['q', 'Trois-quarts'], ['p', 'Profil']];
const ANGLES = [['Profil', 0], ['Trois-quarts', 0.56], ['Face', 1.35], ['Dos', -2.2]];

// Grand aperçu : mouvement au ralenti, et vue au choix.
// Si le navigateur sait afficher de la 3D, on peut tourner librement autour du personnage (glisser).
// Sinon, on propose deux vues déjà dessinées : trois quarts et profil.
function Loupe({ anim, label, sexe, onClose }) {
  const meta = APERCUS[anim];
  const calme = useReducedMotion();
  const [lent, setLent] = useState(true);
  const [mode, setMode] = useState('images'); // images | 3d
  const [vue, setVue] = useState('q');
  const [angle, setAngle] = useState(0.56);
  const reglages = useRef({ vitesse: 0.45, angle: 0.56 }).current;
  reglages.vitesse = lent ? 0.45 : 1;
  reglages.angle = angle;
  const img = useRef(null);
  const toile = useRef(null);
  const scene = useRef(null);
  const prise = useRef(null);

  // la 3D en direct est un plus : on l'essaie, et on reste sur les images si elle ne démarre pas
  useEffect(() => {
    let vivant = true;
    import('@/lib/scene3d').then((m) => m.chargerScene()).then((s) => { if (vivant) { scene.current = s; setMode('3d'); } }).catch(() => {});
    return () => { vivant = false; };
  }, []);

  usePlanche(img, { meta, n: meta?.nl, cols: meta?.colsl, actif: mode === 'images', calme, reglages, cle: `${anim}-${sexe}-${vue}-${mode}` });

  useEffect(() => {
    if (mode !== '3d' || !toile.current) return;
    const c = toile.current;
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    let t = 0;
    const dessin = (dt) => { t += dt * reglages.vitesse; scene.current.rendre(ctx, anim, calme ? 0.25 : t / duree(anim), sexe, reglages.angle); };
    dessin(0);
    return inscrire(dessin);
  }, [mode, anim, sexe, calme, reglages]);

  useEffect(() => {
    // tant que la loupe est ouverte, le clavier ne pilote pas la séance derrière
    const key = (e) => { e.stopImmediatePropagation(); if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [onClose]);

  const glisser = mode === '3d' ? {
    onPointerDown: (e) => { prise.current = { x: e.clientX, a: angle }; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e) => { if (prise.current) setAngle(prise.current.a + (e.clientX - prise.current.x) * 0.012); },
    onPointerUp: () => { prise.current = null; },
    onPointerCancel: () => { prise.current = null; },
  } : {};

  return createPortal(
    <div className="loupe" data-lenis-prevent role="dialog" aria-modal="true" aria-label={label ? `Aperçu : ${label}` : 'Aperçu'} onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      <div className="loupe-in">
        <button className="sheet-x" onClick={onClose} aria-label="Fermer">✕</button>
        {label && <h3>{label}</h3>}
        <div className={`loupe-vue${mode === '3d' ? ' tourne' : ''}`} {...glisser}>
          <span className="fig fig-grand">
            {mode === '3d' ? (
              <canvas ref={toile} aria-hidden />
            ) : meta && (
              <i
                ref={img}
                className="fig-img"
                style={{
                  backgroundImage: `url(/apercus/${anim}-${sexe}-l-${vue}.webp)`,
                  backgroundSize: `${meta.colsl * 100}% ${Math.ceil(meta.nl / meta.colsl) * 100}%`,
                }}
              />
            )}
          </span>
          {mode === '3d' && <span className="loupe-aide">⇆ Glisse pour tourner autour</span>}
        </div>
        <div className="loupe-cmd">
          <div className="chips" role="group" aria-label="Angle de vue">
            {mode === '3d'
              ? ANGLES.map(([t, a]) => (
                <button key={t} className={Math.abs(angle - a) < 0.02 ? 'on' : ''} onClick={() => setAngle(a)}>{t}</button>
              ))
              : VUES.map(([v, t]) => (
                <button key={v} className={vue === v ? 'on' : ''} aria-pressed={vue === v} onClick={() => setVue(v)}>{t}</button>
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
