'use client';
import { useEffect, useReducer, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE } from '../ui';
import Figure from './Figure';
import { useT } from '@/lib/i18n';

export const fmt = (s) => {
  const t = Math.max(0, Math.floor(s));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

const R = 132;
const C = 2 * Math.PI * R;

const DEPART = { i: 0, s: 0, phase: 'pret', running: false, left: null, total: null, elapsed: 0 };

function travail(st, prog, i, s) {
  const ex = prog.exercices[i];
  return { ...st, i, s, phase: 'work', left: ex.sec ?? null, total: ex.sec ?? null };
}
function apresRepos(st, prog) {
  const ex = prog.exercices[st.i];
  return st.s < ex.series - 1 ? travail(st, prog, st.i, st.s + 1) : travail(st, prog, st.i + 1, 0);
}
function apresTravail(st, prog) {
  const ex = prog.exercices[st.i];
  const fini = st.s >= ex.series - 1 && st.i >= prog.exercices.length - 1;
  if (fini) return { ...st, phase: 'fin', running: false, left: null, total: null };
  if (ex.repos > 0) return { ...st, phase: 'rest', left: ex.repos, total: ex.repos };
  return apresRepos(st, prog);
}

function reduire(st, a, prog) {
  switch (a.type) {
    case 'start':
      return st.phase === 'pret' ? { ...travail(st, prog, 0, 0), running: true } : { ...st, running: true };
    case 'pause':
      return { ...st, running: false };
    case 'tick': {
      if (!st.running || st.phase === 'pret' || st.phase === 'fin') return st;
      const elapsed = st.elapsed + a.dt;
      if (st.left === null) return { ...st, elapsed };
      const left = st.left - a.dt;
      if (left > 0) return { ...st, elapsed, left };
      return st.phase === 'work' ? apresTravail({ ...st, elapsed }, prog) : apresRepos({ ...st, elapsed }, prog);
    }
    case 'fait':
      return st.phase === 'work' ? apresTravail(st, prog) : st.phase === 'rest' ? apresRepos(st, prog) : st;
    case 'plus':
      return st.phase === 'rest' ? { ...st, left: st.left + 15, total: Math.max(st.total, st.left + 15) } : st;
    case 'aller': {
      const i = Math.max(0, Math.min(prog.exercices.length - 1, a.i));
      return st.phase === 'pret' || st.phase === 'fin' ? st : travail(st, prog, i, 0);
    }
    case 'encore':
      return DEPART;
    default:
      return st;
  }
}

export default function Player({ prog, onFinish, onClose }) {
  const [st, dispatch] = useReducer((s, a) => reduire(s, a, prog), DEPART);
  const audio = useRef(null);
  const { t } = useT();
  const veille = useRef(null);
  const enregistre = useRef(false);
  const ex = prog.exercices[st.i];
  const suivant = prog.exercices[st.i + 1];

  // horloge : on mesure le temps réel écoulé, pas le nombre de ticks
  useEffect(() => {
    if (!st.running) return;
    let avant = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      dispatch({ type: 'tick', dt: (now - avant) / 1000 });
      avant = now;
    }, 200);
    return () => clearInterval(id);
  }, [st.running]);

  const bip = (freq = 880, ms = 140) => {
    const ctx = audio.current;
    if (!ctx) return;
    try {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + ms / 1000);
    } catch {}
  };

  // signal sonore à chaque changement (effort, repos, fin) et sur 3, 2, 1
  useEffect(() => {
    if (st.phase === 'pret') return;
    bip(st.phase === 'rest' ? 520 : st.phase === 'fin' ? 1040 : 880, st.phase === 'fin' ? 600 : 220);
    navigator.vibrate?.(st.phase === 'fin' ? [120, 80, 120] : 80);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.phase, st.i, st.s]);
  const sec = st.left === null ? null : Math.ceil(st.left);
  useEffect(() => {
    if (st.running && sec !== null && sec <= 3 && sec >= 1) bip(660, 90);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec]);

  // l'écran reste allumé pendant la séance
  useEffect(() => {
    if (!st.running) { veille.current?.release?.().catch(() => {}); veille.current = null; return; }
    navigator.wakeLock?.request('screen').then((w) => { veille.current = w; }).catch(() => {});
    return () => { veille.current?.release?.().catch(() => {}); veille.current = null; };
  }, [st.running]);

  useEffect(() => {
    if (st.phase === 'fin' && !enregistre.current) { enregistre.current = true; onFinish(st.elapsed); }
    if (st.phase === 'pret') enregistre.current = false;
  }, [st.phase, st.elapsed, onFinish]);

  const toggle = () => {
    if (!audio.current) {
      try { audio.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    }
    audio.current?.resume?.();
    dispatch({ type: st.running ? 'pause' : 'start' });
  };

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; audio.current?.close?.(); };
  }, []);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.target.tagName === 'BUTTON') return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.key === 'Enter') dispatch({ type: 'fait' });
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.running]);

  // avancement global, compté en séries
  const totalSeries = prog.exercices.reduce((a, e) => a + e.series, 0);
  const faites = prog.exercices.slice(0, st.i).reduce((a, e) => a + e.series, 0) + st.s + (st.phase === 'rest' ? 1 : 0);
  const avance = st.phase === 'fin' ? 1 : st.phase === 'pret' ? 0 : faites / totalSeries;
  const part = st.left !== null && st.total ? Math.max(0, st.left / st.total) : 1;

  const repos = st.phase === 'rest';
  // aperçu animé : l'exercice en cours, ou le prochain pendant le repos
  const apercu = st.phase === 'pret' ? prog.exercices[0] : repos && st.s >= ex.series - 1 && suivant ? suivant : ex;

  return (
    <motion.div
      className={`player${repos ? ' rest' : ''}`}
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={t('Séance : {titre}', { titre: prog.titre })}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <header className="pl-top">
        <div>
          <small>{prog.titre}</small>
          <b dir="ltr">{fmt(st.elapsed)}</b>
        </div>
        <span className={`pl-state${st.running ? ' on' : ''}`}>
          <i />{t(st.phase === 'fin' ? 'Terminé' : st.running ? 'En cours' : st.phase === 'pret' ? 'Prêt' : 'En pause')}
        </span>
        <button className="pl-x" onClick={onClose} aria-label={t('Quitter la séance')}>✕</button>
      </header>

      <div className="pl-bar"><motion.i animate={{ scaleX: avance }} transition={{ duration: 0.5, ease: EASE }} /></div>

      {st.phase === 'fin' ? (
        <motion.div className="pl-fin" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE }}>
          <small>{t('Séance terminée')}</small>
          <h2 dir="ltr">Stronger than <em>yesterday</em></h2>
          <p className="pl-fin-t" dir="ltr">{fmt(st.elapsed)}</p>
          <p>{t('{titre} · {n} séries. Enregistrée dans ton espace.', { titre: prog.titre, n: totalSeries })}</p>
          <div className="btns">
            <button className="btn" onClick={onClose}>{t('Retour à mes programmes')}</button>
            <button className="btn ghost" onClick={() => dispatch({ type: 'encore' })}>{t('Recommencer')}</button>
          </div>
        </motion.div>
      ) : (
        <div className="pl-body">
          <div className="pl-main">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${st.phase}-${st.i}-${st.s}`}
                className="pl-title"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.28 }}
              >
                <Figure anim={apercu.anim} className="fig-pl" label={apercu.nom} pause={!st.running && st.phase !== 'pret'} loupe />
                <div className="pl-title-txt">
                <small>
                  {st.phase === 'pret'
                    ? t('{n} exercices · environ {m} min', { n: prog.exercices.length, m: prog.minutes })
                    : repos
                      ? t('Repos')
                      : t('Exercice {i} / {n} · série {s} / {t}', { i: st.i + 1, n: prog.exercices.length, s: st.s + 1, t: ex.series })}
                </small>
                <h2>{st.phase === 'pret' ? t('Prêt ?') : repos ? t('Récupère') : ex.nom}</h2>
                <p>
                  {st.phase === 'pret'
                    ? t('On commence par : {nom}.', { nom: prog.exercices[0].nom })
                    : repos
                      ? t('Ensuite : {x}', { x: st.s < ex.series - 1 ? t('{nom}, série {n}', { nom: ex.nom, n: st.s + 2 }) : suivant?.nom })
                      : ex.conseil}
                </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="pl-ring" dir="ltr">
              <svg viewBox="0 0 300 300" aria-hidden>
                <circle cx="150" cy="150" r={R} />
                <circle cx="150" cy="150" r={R} className="arc" strokeDasharray={C} strokeDashoffset={C * (1 - part)} />
              </svg>
              <div className="pl-ring-in" aria-live="off">
                {st.phase === 'pret' ? (
                  <b className="go">GO</b>
                ) : st.left !== null ? (
                  <><b>{fmt(Math.ceil(st.left))}</b><span>{t(repos ? 'de repos' : 'd’effort')}</span></>
                ) : (
                  <><b>{ex.reps}</b><span>{t('répétitions')}</span></>
                )}
              </div>
            </div>

            <div className="pl-ctrl">
              <button className="pl-side" onClick={() => dispatch({ type: 'aller', i: st.i - 1 })} disabled={st.phase === 'pret' || st.i === 0} aria-label={t('Exercice précédent')}>‹</button>
              <motion.button className="pl-play" onClick={toggle} whileTap={{ scale: 0.92 }} aria-label={t(st.running ? 'Mettre en pause' : 'Démarrer')}>
                {st.running ? (
                  <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden><rect x="5" y="4" width="5" height="16" rx="1.5" /><rect x="14" y="4" width="5" height="16" rx="1.5" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden><path d="M7 4.500v15a1 1 0 0 0 1.500.900l12.500-7.500a1 1 0 0 0 0-1.800L8.500 3.600A1 1 0 0 0 7 4.500Z" /></svg>
                )}
              </motion.button>
              <button className="pl-side" onClick={() => dispatch({ type: 'aller', i: st.i + 1 })} disabled={st.phase === 'pret' || st.i >= prog.exercices.length - 1} aria-label={t('Exercice suivant')}>›</button>
            </div>

            <div className="pl-actions">
              {st.phase === 'pret' && <span className="pl-hint">{t('Appuie sur ▶ pour lancer le chrono.')}</span>}
              {st.phase === 'work' && (
                <button className="btn" onClick={() => dispatch({ type: 'fait' })}>
                  {t(st.left === null ? 'Série terminée ✓' : 'Passer')}
                </button>
              )}
              {repos && (
                <>
                  <button className="btn" onClick={() => dispatch({ type: 'fait' })}>{t('Passer le repos')}</button>
                  <button className="btn ghost" onClick={() => dispatch({ type: 'plus' })}>{t('+ 15 s')}</button>
                </>
              )}
            </div>
          </div>

          <ol className="pl-list">
            {prog.exercices.map((e, i) => (
              <li key={i} className={st.phase !== 'pret' && i < st.i ? 'ok' : st.phase !== 'pret' && i === st.i ? 'now' : ''}>
                <button onClick={() => dispatch({ type: 'aller', i })} disabled={st.phase === 'pret'}>
                  <i>{st.phase !== 'pret' && i < st.i ? '✓' : i + 1}</i>
                  <span>{e.nom}</span>
                  <em><bdi>{e.series} × {e.sec ? fmt(e.sec) : e.reps}</bdi></em>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </motion.div>
  );
}
