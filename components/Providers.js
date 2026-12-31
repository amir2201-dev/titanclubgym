'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from 'motion/react';
import Loader, { ReadyContext } from './Loader';
import { LangueProvider } from '@/lib/i18n';
import Installer from './Installer';

function CursorGlow() {
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const sx = useSpring(x, { stiffness: 120, damping: 22 });
  const sy = useSpring(y, { stiffness: 120, damping: 22 });
  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);
  return <motion.div className="cursor-glow" style={{ x: sx, y: sy }} aria-hidden />;
}

export default function Providers({ children }) {
  // l'écran de chargement ne s'affiche que sur la page d'accueil
  const [loading, setLoading] = useState(usePathname() === '/');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.15, wheelMultiplier: 1.15 });
    return () => lenis.destroy();
  }, []);

  return (
    <LangueProvider>
    <MotionConfig reducedMotion="user">
      <CursorGlow />
      <div className="grain" aria-hidden />
      <AnimatePresence>{loading && <Loader key="loader" onDone={() => setLoading(false)} />}</AnimatePresence>
      <ReadyContext.Provider value={!loading}>{children}<Installer /></ReadyContext.Provider>
    </MotionConfig>
    </LangueProvider>
  );
}
