'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { AFFICHES, CONFIG, HORAIRES, JOURS, ORDRE, PLANNING } from '@/lib/data';
import { useClock } from '@/lib/useClock';
import { useT } from '@/lib/i18n';
import { EASE, Reveal, SectionHead } from './ui';

function Poster({ day }) {
  const { t } = useT();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 160, damping: 18 });

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => { mx.set(0); my.set(0); };

  return (
    <div className="poster-wrap" onPointerMove={move} onPointerLeave={leave}>
      <motion.div className="poster" style={{ rotateX: rx, rotateY: ry }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={day}
            src={`/img/programme-${AFFICHES[day]}.webp`}
            alt={t('Affiche du programme du {jour}', { jour: t(JOURS[day]).toLowerCase() })}
            width="720"
            height="960"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: EASE }}
          />
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function Planning() {
  const { t, heure } = useT();
  const now = useClock();
  const today = now ? now.getDay() : null;
  const [day, setDay] = useState(1);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (today !== null && !touched) setDay(today);
  }, [today, touched]);

  const list = PLANNING[day] || [];
  const h = HORAIRES[day];

  return (
    <section className="sec" id="planning">
      <SectionHead no="01" title={t('Planning§cours')} accent={t('des cours')} note={t('Choisis un jour. Le spinning se réserve en ligne.')} />

      <Reveal className="days" role="tablist" aria-label={t('Jour de la semaine')}>
        {ORDRE.map((d) => (
          <button
            key={d}
            role="tab"
            aria-selected={d === day}
            className={d === day ? 'on' : ''}
            onClick={() => { setDay(d); setTouched(true); }}
          >
            {d === day && (
              <motion.span layoutId="day-pill" className="pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
            )}
            <span>{t(JOURS[d].slice(0, 3))}</span>
            {d === today && <em>{t('auj.')}</em>}
          </button>
        ))}
      </Reveal>

      <div className="plan">
        <div className="plan-list">
          <div className="plan-day">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h3
                key={day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {t(JOURS[day])}
              </motion.h3>
            </AnimatePresence>
            <span>{t('Salle ouverte de {a} à {b}', { a: heure(h[0]), b: heure(h[1]) })}</span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={day}
              initial="out"
              animate="in"
              exit="out"
              variants={{ in: { transition: { staggerChildren: 0.045 } }, out: { transition: { duration: 0.12 } } }}
            >
              {list.map((c) => (
                <motion.li
                  key={c[0] + c[1]}
                  variants={{
                    out: { opacity: 0, x: -40, skewX: 6 },
                    in: { opacity: 1, x: 0, skewX: 0, transition: { duration: 0.38, ease: EASE } },
                  }}
                  whileHover={{ x: 10 }}
                >
                  <time>{c[0]}</time>
                  <div>
                    <b>{t(c[1])}</b>
                    {c[2] && <small>{t('avec {coach}', { coach: t(c[2]) })}</small>}
                  </div>
                  {c[3] && (
                    <a className="btn sm" href={CONFIG.spinningForm} target="_blank" rel="noopener">{t('Réserver')}</a>
                  )}
                </motion.li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        <Reveal delay={0.15}>
          <Poster day={day} />
        </Reveal>
      </div>
    </section>
  );
}
