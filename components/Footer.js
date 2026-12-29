'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { wa } from '@/lib/data';
import { IconArrow } from './ui';

export default function Footer() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], ['45%', '0%']);
  const o = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  return (
    <footer className="foot" ref={ref}>
      <div className="foot-cta">
        <p>Ta première séance commence par un message.</p>
        <a className="btn" href={wa("je veux m'inscrire.")} target="_blank" rel="noopener">
          Écrire à la salle <IconArrow />
        </a>
      </div>
      <motion.div className="foot-big" style={{ y, opacity: o }} aria-hidden>TITAN</motion.div>
      <div className="foot-line">
        <span>© TITAN CLUB GYM · Grombalia</span>
        <span>Stronger than yesterday</span>
      </div>
    </footer>
  );
}
