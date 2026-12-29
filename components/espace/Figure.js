'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAnimationFrame, useInView, useReducedMotion } from 'motion/react';
import { LEN, SOL, dessiner, duree } from '@/lib/figure.mjs';
import { chargerScene } from '@/lib/scene3d';

// Profil choisi par l'adhérent : 'H' (homme) ou 'F' (femme). Il décide du personnage affiché.
export const ProfilContext = createContext('H');

// Un seul chef d'orchestre pour tous les aperçus visibles : une boucle, une scène 3D partagée.
const actifs = new Set();
let scene = null, boucle = 0, dernier = 0, tour = 0;

// Un seul message par page vers le journal de diagnostic (voir app/api/diag) : 3D démarrée, ou raison de l'échec.
let signale = false;
function signaler(etat, detail) {
  if (signale || typeof window === 'undefined') return;
  signale = true;
  let carte = 'inconnue';
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    carte = gl ? (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'webgl sans détail') : 'PAS DE WEBGL';
  } catch (e) { carte = `erreur webgl : ${e}`; }
  const corps = JSON.stringify({ etat, detail: String(detail || '').slice(0, 200), carte, version: process.env.NEXT_PUBLIC_BUILD, navigateur: navigator.userAgent.slice(0, 120) });
  fetch('/api/diag', { method: 'POST', body: corps, keepalive: true }).catch(() => {});
}
function battre(now) {
  const dt = Math.min(now - dernier, 60) / 1000;
  dernier = now; tour += 1;
  const nombreux = actifs.size > 5; // beaucoup d'aperçus à l'écran : chacun est redessiné une image sur deux
  let i = 0;
  for (const f of actifs) {
    f.temps.current += dt * (f.reglages?.vitesse ?? 1);
    if (!nombreux || f.reglages || (i + tour) % 2 === 0) scene.rendre(f.ctx, f.anim, f.temps.current / duree(f.anim), f.sexe, f.reglages?.angle);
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
export default function Figure({ anim, className = '', pause = false, label, loupe = false, reglages = null }) {
  const [ouverte, setOuverte] = useState(false);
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
      .then((s) => { scene = s; if (typeof window !== 'undefined') window.__titanScene = s; signaler('3d ok'); if (vivant) setMode('3d'); })
      .catch((e) => { signaler('3d en panne', e?.message || e); if (vivant) setMode('traits'); });
    return () => { vivant = false; };
  }, []);

  useEffect(() => { temps.current = 0; }, [anim]);

  useEffect(() => {
    if (mode !== '3d' || !toile.current) return;
    const c = toile.current;
    const cote = Math.min(512, Math.max(96, Math.round(c.clientWidth * Math.min(window.devicePixelRatio || 1, 2))));
    if (c.width !== cote) { c.width = cote; c.height = cote; }
    const f = { ctx: c.getContext('2d'), anim, sexe, temps, reglages };
    scene.rendre(f.ctx, anim, calme ? 0.25 : temps.current / duree(anim), sexe, reglages?.angle);
    if (!visible || pause || calme) return;
    actifs.add(f);
    lancer();
    return () => { actifs.delete(f); };
  }, [mode, anim, sexe, visible, pause, calme, reglages]);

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

  const Balise = loupe ? 'button' : 'span';
  return (
    <Balise
      ref={box}
      className={`fig ${className}${loupe ? ' fig-loupe' : ''}`}
      {...(loupe
        ? { type: 'button', onClick: () => setOuverte(true), 'aria-label': `Agrandir l’aperçu${label ? ` : ${label}` : ''}` }
        : { role: 'img', 'aria-label': label ? `Aperçu : ${label}` : 'Aperçu de l’exercice' })}
    >
      {mode === '3d' && <canvas ref={toile} aria-hidden />}
      {loupe && <i className="fig-plus" aria-hidden>⤢</i>}
      {ouverte && <Loupe anim={anim} label={label} sexe={sexe} onClose={() => setOuverte(false)} />}
      {d0 && <i className="fig-secours" title="La 3D n’a pas pu démarrer sur ce navigateur : aperçu simplifié.">2D</i>}
      {d0 && (
        <svg viewBox="0 0 120 120" aria-hidden>
          <path className="fig-sol" d={`M10 ${SOL + 3.5}H110`} />
          <path className="fig-acc" ref={acc} d={d0.acc} />
          <path className="fig-loin" ref={loin} d={d0.loin} />
          <path className="fig-pres" ref={pres} d={d0.pres} />
          <circle className="fig-tete" ref={tete} cx={d0.tete[0].toFixed(1)} cy={d0.tete[1].toFixed(1)} r={LEN.tete} />
        </svg>
      )}
    </Balise>
  );
}

const ANGLES = [['Profil', 0], ['Trois-quarts', 0.56], ['Face', 1.35], ['Dos', -2.2]];

// Grand aperçu : on peut ralentir le mouvement et tourner autour du personnage (glisser, ou boutons d'angle).
function Loupe({ anim, label, sexe, onClose }) {
  const [lent, setLent] = useState(true);
  const [angle, setAngle] = useState(0.56);
  const reglages = useRef({ vitesse: 0.45, angle: 0.56 }).current;
  reglages.vitesse = lent ? 0.45 : 1;
  reglages.angle = angle;
  const prise = useRef(null);

  useEffect(() => {
    // tant que la loupe est ouverte, le clavier ne pilote pas la séance derrière
    const key = (e) => { e.stopImmediatePropagation(); if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [onClose]);

  const glisser = {
    onPointerDown: (e) => { prise.current = { x: e.clientX, a: angle }; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e) => { if (prise.current) setAngle(prise.current.a + (e.clientX - prise.current.x) * 0.012); },
    onPointerUp: () => { prise.current = null; },
    onPointerCancel: () => { prise.current = null; },
  };

  return createPortal(
    <ProfilContext.Provider value={sexe}>
      <div className="loupe" data-lenis-prevent role="dialog" aria-modal="true" aria-label={label ? `Aperçu : ${label}` : 'Aperçu'} onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
        <div className="loupe-in">
          <button className="sheet-x" onClick={onClose} aria-label="Fermer">✕</button>
          {label && <h3>{label}</h3>}
          <div className="loupe-vue" {...glisser}>
            <Figure anim={anim} className="fig-grand" label={label} reglages={reglages} />
            <span className="loupe-aide">⇆ Glisse pour tourner autour</span>
          </div>
          <div className="loupe-cmd">
            <div className="chips" role="group" aria-label="Angle de vue">
              {ANGLES.map(([t, a]) => (
                <button key={t} className={Math.abs(angle - a) < 0.02 ? 'on' : ''} onClick={() => setAngle(a)}>{t}</button>
              ))}
            </div>
            <div className="chips" role="group" aria-label="Vitesse">
              <button className={lent ? 'on' : ''} aria-pressed={lent} onClick={() => setLent(true)}>Ralenti</button>
              <button className={!lent ? 'on' : ''} aria-pressed={!lent} onClick={() => setLent(false)}>Vitesse réelle</button>
            </div>
          </div>
        </div>
      </div>
    </ProfilContext.Provider>,
    document.body,
  );
}
