'use client';
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from 'motion/react';
import { PANOS, VISITE, pad } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { Reveal, SectionHead } from './ui';

const ZONES = [...new Set(PANOS.map((p) => p[0]))];
const PHOTOS = VISITE.flatMap(([zone, nums]) => nums.map((n) => ({ zone, n })));

// Panorama : on glisse dans la photo pour regarder autour.
function Pano() {
  const { t } = useT();
  const [cur, setCur] = useState(0);
  const [max, setMax] = useState(0);
  const [touched, setTouched] = useState(false);
  const box = useRef(null);
  const img = useRef(null);
  const ctrl = useRef(null);
  const x = useMotionValue(0);
  const visible = useInView(box);

  // le défilement automatique s'arrête quand le panorama n'est pas à l'écran
  useEffect(() => {
    if (touched || !ctrl.current) return;
    if (visible) ctrl.current.play(); else ctrl.current.pause();
  }, [visible, touched, max]);

  useEffect(() => {
    const el = img.current;
    const start = () => {
      const m = Math.max(0, el.offsetWidth - box.current.offsetWidth);
      setMax(m);
      ctrl.current?.stop();
      x.set(0);
      if (m > 4) {
        ctrl.current = animate(x, -m, { duration: m / 40, ease: 'linear', repeat: Infinity, repeatType: 'reverse' });
      }
    };
    if (el.complete && el.naturalWidth) start();
    else el.addEventListener('load', start, { once: true });
    window.addEventListener('resize', start);
    return () => {
      ctrl.current?.stop();
      el.removeEventListener('load', start);
      window.removeEventListener('resize', start);
    };
  }, [cur, x]);

  const stop = () => { ctrl.current?.stop(); setTouched(true); };
  const go = (i) => setCur(Math.max(0, Math.min(PANOS.length - 1, i)));

  return (
    <Reveal className="pano-block">
      <div className="chips">
        {ZONES.map((z) => (
          <button
            key={z}
            className={PANOS[cur][0] === z ? 'on' : ''}
            onClick={() => go(PANOS.findIndex((p) => p[0] === z))}
          >
            {t(z)}
          </button>
        ))}
      </div>
      <div className="pano" ref={box} dir="ltr" onPointerDown={stop}>
        <motion.img
          key={cur}
          ref={img}
          src={`/img/pano-${pad(PANOS[cur][1])}.webp`}
          alt={t('Vue panoramique : {zone}', { zone: t(PANOS[cur][0]) })}
          draggable={false}
          drag="x"
          dragConstraints={{ left: -max, right: 0 }}
          dragElastic={0.04}
          style={{ x }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
        <span className="pano-tag">{t(PANOS[cur][0])}</span>
        <span className="pano-count">{pad(cur + 1)} / {PANOS.length}</span>
        {!touched && <span className="pano-hint">{t('⇆ Glisse pour regarder autour')}</span>}
        <button className="arrow prev" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label={t('Panorama précédent')}>‹</button>
        <button className="arrow next" onClick={() => go(cur + 1)} disabled={cur === PANOS.length - 1} aria-label={t('Panorama suivant')}>›</button>
      </div>
    </Reveal>
  );
}

// Galerie : les photos défilent toutes seules sur le côté, en boucle. La page, elle, descend normalement.
// On peut les faire glisser à la main ; le défilement s'arrête sous la souris et pendant la vidéo.
const VITESSE = 46; // pixels par seconde
const boucle = (v, l) => (l > 0 ? -((((-v) % l) + l) % l) : 0);

function Groupe({ cache, t, onVideo }) {
  return (
    <div className="gal-groupe" aria-hidden={cache || undefined}>
      <figure className="gal-card video">
        <video
          src="/img/visite.mp4" poster="/img/visite-poster.jpg" controls playsInline muted preload="none" tabIndex={cache ? -1 : undefined}
          onPlay={() => onVideo(1)} onPause={() => onVideo(-1)} onEnded={() => onVideo(-1)}
        />
        <figcaption><b>00</b>{t('La visite en vidéo')}</figcaption>
      </figure>
      {PHOTOS.map((p, i) => (
        <figure className="gal-card" key={p.n} style={{ '--tilt': `${i % 2 ? 1.5 : -1.5}deg` }}>
          <img src={`/img/visite-${pad(p.n)}.webp`} alt={cache ? '' : t(p.zone)} loading="lazy" decoding="async" width="720" height="960" draggable={false} />
          <figcaption><b>{pad(i + 1)}</b>{t(p.zone)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Galerie() {
  const { t } = useT();
  const calme = useReducedMotion();
  const box = useRef(null);
  const track = useRef(null);
  const x = useMotionValue(0);
  const visible = useInView(box, { margin: '120px 0px' });
  const etat = useRef({ large: 0, survol: false, video: 0, prise: null, glisse: false }).current;

  useEffect(() => {
    const mesurer = () => { etat.large = track.current.firstElementChild.offsetWidth; };
    mesurer();
    const obs = new ResizeObserver(mesurer);
    obs.observe(track.current.firstElementChild);
    return () => obs.disconnect();
  }, [etat]);

  useAnimationFrame((_, dt) => {
    if (calme || !visible || etat.survol || etat.prise || etat.video > 0) return;
    x.set(boucle(x.get() - (VITESSE * Math.min(dt, 60)) / 1000, etat.large));
  });

  // glisser à la main : horizontal seulement, le défilement vertical de la page reste libre
  const prendre = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('video')) return;
    etat.prise = { id: e.pointerId, x0: e.clientX, depart: x.get() };
    etat.glisse = false;
  };
  const bouger = (e) => {
    const p = etat.prise;
    if (!p || p.id !== e.pointerId) return;
    const d = e.clientX - p.x0;
    if (!etat.glisse && Math.abs(d) > 6) { etat.glisse = true; e.currentTarget.setPointerCapture?.(e.pointerId); }
    if (etat.glisse) x.set(boucle(p.depart + d, etat.large));
  };
  const lacher = (e) => { if (etat.prise?.id === e.pointerId) etat.prise = null; };

  return (
    <div className="gal" ref={box}>
      <div className="gal-intro">
        <h3>{t('La salle,')}<br /><em>{t('zone par zone')}</em></h3>
        <p>{t('{n} photos · {z} zones. Elles défilent toutes seules : glisse pour aller plus vite.', { n: PHOTOS.length, z: VISITE.length })}</p>
      </div>
      <div
        className="gal-bande"
        dir="ltr"
        role="group"
        aria-label={t('Photos de la salle')}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') etat.survol = true; }}
        onPointerLeave={() => { etat.survol = false; }}
        onPointerDown={prendre}
        onPointerMove={bouger}
        onPointerUp={lacher}
        onPointerCancel={lacher}
      >
        <motion.div className="gal-track" ref={track} style={{ x }}>
          <Groupe t={t} onVideo={(d) => { etat.video = Math.max(0, etat.video + d); }} />
          <Groupe t={t} cache onVideo={(d) => { etat.video = Math.max(0, etat.video + d); }} />
        </motion.div>
      </div>
    </div>
  );
}

export default function Visite() {
  const { t } = useT();
  return (
    <>
      <section className="sec" id="visite">
        <SectionHead no="02" title={t('Visite§titre')} accent={t('de la salle')} note={t('Comme si tu y étais.')} />
        <Pano />
      </section>
      <Galerie />
    </>
  );
}
