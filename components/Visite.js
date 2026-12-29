'use client';
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useScroll, useTransform } from 'motion/react';
import { PANOS, VISITE, pad } from '@/lib/data';
import { Reveal, SectionHead } from './ui';

const ZONES = [...new Set(PANOS.map((p) => p[0]))];
const PHOTOS = VISITE.flatMap(([zone, nums]) => nums.map((n) => ({ zone, n })));

// Panorama : on glisse dans la photo pour regarder autour.
function Pano() {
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
            {z}
          </button>
        ))}
      </div>
      <div className="pano" ref={box} onPointerDown={stop}>
        <motion.img
          key={cur}
          ref={img}
          src={`/img/pano-${pad(PANOS[cur][1])}.webp`}
          alt={`Vue panoramique : ${PANOS[cur][0]}`}
          draggable={false}
          drag="x"
          dragConstraints={{ left: -max, right: 0 }}
          dragElastic={0.04}
          style={{ x }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
        <span className="pano-tag">{PANOS[cur][0]}</span>
        <span className="pano-count">{pad(cur + 1)} / {PANOS.length}</span>
        {!touched && <span className="pano-hint">⇆ Glisse pour regarder autour</span>}
        <button className="arrow prev" onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Panorama précédent">‹</button>
        <button className="arrow next" onClick={() => go(cur + 1)} disabled={cur === PANOS.length - 1} aria-label="Panorama suivant">›</button>
      </div>
    </Reveal>
  );
}

// Galerie : la page descend, les photos défilent sur le côté.
function Galerie() {
  const sec = useRef(null);
  const track = useRef(null);
  const [range, setRange] = useState(0);
  const { scrollYProgress } = useScroll({ target: sec, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, (v) => -v * range);
  const bar = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  useEffect(() => {
    const calc = () => setRange(Math.max(0, track.current.scrollWidth - window.innerWidth));
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  return (
    <div className="gal" ref={sec} style={{ height: `calc(100vh + ${Math.round(range * 0.6)}px)` }}>
      <div className="gal-stick">
        <motion.div className="gal-track" ref={track} style={{ x }}>
          <div className="gal-intro">
            <h3>La salle,<br /><em>zone par zone</em></h3>
            <p>{PHOTOS.length} photos · {VISITE.length} zones. Continue de descendre.</p>
          </div>
          <figure className="gal-card video">
            <video src="/img/visite.mp4" poster="/img/visite-poster.jpg" controls playsInline muted preload="none" />
            <figcaption><b>00</b>La visite en vidéo</figcaption>
          </figure>
          {PHOTOS.map((p, i) => (
            <figure className="gal-card" key={p.n} style={{ '--tilt': `${i % 2 ? 1.5 : -1.5}deg` }}>
              <img src={`/img/visite-${pad(p.n)}.webp`} alt={p.zone} loading="lazy" decoding="async" width="720" height="960" />
              <figcaption><b>{pad(i + 1)}</b>{p.zone}</figcaption>
            </figure>
          ))}
        </motion.div>
        <motion.span className="gal-bar" style={{ scaleX: bar }} />
      </div>
    </div>
  );
}

export default function Visite() {
  return (
    <>
      <section className="sec" id="visite">
        <SectionHead no="02" title="Visite" accent="de la salle" note="Comme si tu y étais." />
        <Pano />
      </section>
      <Galerie />
    </>
  );
}
