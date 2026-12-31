'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { CONFIG, wa } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { IconArrow, IconFb, IconInsta } from './ui';

export default function Footer() {
  const ref = useRef(null);
  const { t } = useT();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], ['45%', '0%']);
  const o = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  return (
    <footer className="foot" ref={ref}>
      <div className="foot-cta">
        <p>{t('Ta première séance commence par un message.')}</p>
        <a className="btn" href={wa("je veux m'inscrire.")} target="_blank" rel="noopener">
          {t('Écrire à la salle')} <IconArrow />
        </a>
      </div>
      <div className="foot-social">
        <span>{t('Suis-nous')}</span>
        <a href={CONFIG.instagram} target="_blank" rel="noopener" aria-label="Instagram"><IconInsta /></a>
        <a href={CONFIG.facebook} target="_blank" rel="noopener" aria-label="Facebook"><IconFb /></a>
      </div>
      <motion.div className="foot-big" dir="ltr" style={{ y, opacity: o }} aria-hidden>TITAN</motion.div>
      <div className="foot-line">
        <span>© TITAN CLUB GYM · {t('Grombalia')}</span>
        <span dir="ltr">Stronger than yesterday</span>
      </div>
    </footer>
  );
}
