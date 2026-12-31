'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { CONFIG } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { nextClass, openState, useClock } from '@/lib/useClock';
import { useReady } from './Loader';
import { EASE, IconArrow } from './ui';

function Line({ text, className, delay, play }) {
  return (
    <span className={`h-line ${className || ''}`} dir="ltr" aria-hidden>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          initial={{ y: '112%', rotate: 6 }}
          animate={play ? { y: 0, rotate: 0 } : undefined}
          transition={{ duration: 0.8, ease: EASE, delay: delay + i * 0.022 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

// Les néons hexagonaux du plafond de la salle, redessinés en lumière.
const HEX = [
  { d: 'M300 60 L440 140 L440 300 L300 380 L160 300 L160 140 Z', delay: 0.2 },
  { d: 'M470 250 L560 302 L560 406 L470 458 L380 406 L380 302 Z', delay: 0.4 },
  { d: 'M150 330 L222 372 L222 456 L150 498 L78 456 L78 372 Z', delay: 0.55 },
];

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.25]);
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const play = useReady(); // l'entrée attend la fin de l'écran de chargement
  const now = useClock();
  const tr = useT();
  const { t } = tr;
  const etat = openState(now, tr);
  const next = nextClass(now);

  return (
    <section className="hero" id="top" ref={ref}>
      <motion.div className="hero-bg" style={{ y: bgY, scale: bgScale }} aria-hidden />
      <div className="hero-shade" aria-hidden />

      <svg className="hex" viewBox="0 0 620 540" aria-hidden>
        {HEX.map((h, i) => (
          <motion.path
            key={i}
            d={h.d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={play ? { pathLength: 1, opacity: [0, 1, 0.55, 1] } : undefined}
            transition={{
              pathLength: { duration: 1.2, ease: 'easeInOut', delay: h.delay },
              opacity: { duration: 1.2, delay: h.delay, times: [0, 0.2, 0.3, 1] },
            }}
          />
        ))}
      </svg>

      <motion.div className="hero-in" style={{ y: titleY, opacity: fade }}>
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, x: -20 }}
          animate={play ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <i /> {t('Salle de sport · Grombalia')}
        </motion.p>

        <h1 aria-label="Stronger than yesterday">
          <Line play={play} text="STRONGER" delay={0.05} />
          <span className="h-row">
            <Line play={play} text="THAN" className="outline" delay={0.2} />
            {next && play && (
              <motion.a
                className="next"
                href={next.spin ? CONFIG.spinningForm : '#planning'}
                target={next.spin ? '_blank' : undefined}
                rel={next.spin ? 'noopener' : undefined}
                initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: -3 }}
                whileHover={{ rotate: 0, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              >
                <small>{t('Prochain cours · {quand}', { quand: t(next.quand) })}</small>
                <b><em>{next.heure}</em> {t(next.cours)}</b>
                {next.coach && <span>{t('avec {coach}', { coach: t(next.coach) })}</span>}
              </motion.a>
            )}
          </span>
          <Line play={play} text="YESTERDAY" className="neon" delay={0.32} />
        </h1>

        <motion.div
          className="hero-foot"
          initial={{ opacity: 0, y: 30 }}
          animate={play ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.7, ease: EASE, delay: 0.6 }}
        >
          <div>
            <p>
              {t('Musculation, cours collectifs, spinning, boxe, pilates et activités pour les enfants. Réserve ta place en un clic.')}
            </p>
            <div className="btns">
              <a className="btn" href={CONFIG.spinningForm} target="_blank" rel="noopener">
                {t('Réserver le spinning')} <IconArrow />
              </a>
              <a className="btn ghost" href="#coach">{t('Coach privé')}</a>
            </div>
          </div>
          <ul className="stats">
            <li><b>25</b><span>{t('cours par semaine')}</span></li>
            <li><b>{t('7j/7')}</b><span>{etat ? etat.text : t('ouvert toute la semaine')}</span></li>
            <li><b>50<small>{t('DT')}</small></b><span>{t('pour commencer')}</span></li>
          </ul>
        </motion.div>
      </motion.div>

      <motion.span
        className="scroll-hint"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      />
    </section>
  );
}
