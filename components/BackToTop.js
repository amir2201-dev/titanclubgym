'use client';
import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useT } from '@/lib/i18n';

// Flèche pour remonter, entourée d'un anneau qui montre où on en est dans la page.
export default function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  const { t } = useT();
  useMotionValueEvent(scrollY, 'change', (v) => setShow(v > 700));

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          className="to-top"
          href="#top"
          aria-label={t('Remonter en haut de la page')}
          initial={{ opacity: 0, y: 24, scale: 0.7 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.7 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
        >
          <svg viewBox="0 0 56 56" aria-hidden>
            <circle cx="28" cy="28" r="25" />
            <motion.circle cx="28" cy="28" r="25" className="arc" style={{ pathLength: scrollYProgress }} />
            <path d="M28 37V20M20.500 27 28 19.500 35.500 27" />
          </svg>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
