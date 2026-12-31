'use client';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';
import { CONFIG, wa } from '@/lib/data';
import { Langues, useT } from '@/lib/i18n';
import { openState, useClock } from '@/lib/useClock';
import { EASE, IconFb, IconInsta, IconWa } from './ui';

const LINKS = [
  ['Planning', '#planning'],
  ['Visite', '#visite'],
  ['Tarifs', '#tarifs'],
  ['Kids', '#kids'],
  ['Coach privé', '#coach'],
  ['Espace adhérent', '#abo'],
  ['Accès', '#contact'],
];

export default function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const tr = useT();
  const { t } = tr;
  const etat = openState(useClock(), tr);

  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(v > 40);
    setHidden(v > 500 && v > prev);
  });

  // menu plein écran (téléphones, tablettes, petits ordinateurs) : Échap pour fermer,
  // et il se ferme tout seul si la fenêtre devient assez large pour la barre de liens
  useEffect(() => {
    if (!menu) return;
    const key = (e) => { if (e.key === 'Escape') setMenu(false); };
    const large = window.matchMedia('(min-width: 1181px)');
    const fermer = () => { if (large.matches) setMenu(false); };
    window.addEventListener('keydown', key);
    large.addEventListener('change', fermer);
    return () => { window.removeEventListener('keydown', key); large.removeEventListener('change', fermer); };
  }, [menu]);

  return (
    <>
      <motion.header
        className={`nav${solid || menu ? ' solid' : ''}`}
        initial={{ y: -90 }}
        animate={{ y: hidden && !menu ? -90 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <a className="brand" href="#top" aria-label={t('TITAN CLUB GYM, haut de page')} onClick={() => setMenu(false)}>
          <img src="/img/icon-192.png" alt="" width="42" height="42" />
          <span><b>TITAN</b><small>CLUB GYM</small></span>
        </a>
        <nav aria-label="Sections">
          {LINKS.map(([tx, h]) => (
            <a key={h} href={h}>{t(tx)}</a>
          ))}
        </nav>
        <div className="nav-right">
          <Langues />
          {etat && (
            <span className={`live${etat.open ? ' on' : ''}`}><i />{etat.text}</span>
          )}
          <a className="btn sm" href={wa()} target="_blank" rel="noopener">
            <IconWa /> WhatsApp
          </a>
          <button
            className={`burger${menu ? ' open' : ''}`}
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-controls="menu"
            aria-label={t(menu ? 'Fermer le menu' : 'Ouvrir le menu')}
          >
            <i /><i />
          </button>
        </div>
        <motion.span className="progress" style={{ scaleX: bar }} />
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div
            id="menu"
            className="menu"
            data-lenis-prevent
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Menu">
              {LINKS.map(([tx, h], i) => (
                <motion.a
                  key={h}
                  href={h}
                  onClick={() => setMenu(false)}
                  initial={{ opacity: 0, y: 34 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.16 + i * 0.045 }}
                >
                  <small>{String(i + 1).padStart(2, '0')}</small>{t(tx)}
                </motion.a>
              ))}
            </nav>
            <motion.div className="menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              {etat && <span className={`live${etat.open ? ' on' : ''}`}><i />{etat.text}</span>}
              <span className="socials">
                <a href={CONFIG.instagram} target="_blank" rel="noopener" aria-label="Instagram"><IconInsta /></a>
                <a href={CONFIG.facebook} target="_blank" rel="noopener" aria-label="Facebook"><IconFb /></a>
              </span>
              <a className="btn" href={wa()} target="_blank" rel="noopener"><IconWa /> WhatsApp</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="dock" aria-label={t('Raccourcis')}>
        <a href="#planning">{t('Planning')}</a>
        <a href="#tarifs">{t('Tarifs')}</a>
        <a href="#coach">{t('Coach')}</a>
        <a className="go" href={wa()} target="_blank" rel="noopener"><IconWa /> WhatsApp</a>
      </nav>
    </>
  );
}
