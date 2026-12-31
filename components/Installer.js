'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useT } from '@/lib/i18n';
import { useReady } from './Loader';
import { EASE } from './ui';

const CLE = 'titanInstall';
const PAUSE = 7 * 24 * 3600 * 1000; // après « Plus tard », la proposition revient dans une semaine

// Sur téléphone : propose de mettre le site sur l'écran d'accueil, comme une app.
// Android : le bouton lance l'installation du navigateur. iPhone : Safari n'a pas ce bouton, on montre le geste à faire.
export default function Installer() {
  const { t } = useT();
  const pret = useReady();
  const invite = useRef(null);
  const [mode, setMode] = useState(null); // 'android' | 'ios'
  const [montre, setMontre] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const installee = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const telephone = window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900;
    let repousse = 0;
    try { repousse = Number(localStorage.getItem(CLE)) || 0; } catch {}
    if (installee || !telephone || Date.now() - repousse < PAUSE) return;

    const ua = navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) {
      // sur iPhone, seul Safari sait ajouter à l'écran d'accueil
      if (!/crios|fxios|edgios|instagram|fban|fbav/i.test(ua)) setMode('ios');
      return;
    }
    const capter = (e) => { e.preventDefault(); invite.current = e; setMode('android'); };
    const finie = () => { setMode(null); };
    window.addEventListener('beforeinstallprompt', capter);
    window.addEventListener('appinstalled', finie);
    return () => { window.removeEventListener('beforeinstallprompt', capter); window.removeEventListener('appinstalled', finie); };
  }, []);

  // on laisse le visiteur regarder la page quelques secondes avant de proposer
  useEffect(() => {
    if (!mode || !pret) return;
    const id = setTimeout(() => setMontre(true), 3500);
    return () => clearTimeout(id);
  }, [mode, pret]);

  const fermer = () => {
    setMontre(false); setMode(null);
    try { localStorage.setItem(CLE, String(Date.now())); } catch {}
  };
  const installer = async () => {
    const e = invite.current;
    if (!e) return;
    e.prompt();
    await e.userChoice.catch(() => {});
    invite.current = null;
    fermer();
  };

  return (
    <AnimatePresence>
      {montre && mode && (
        <motion.aside
          className="installer"
          role="dialog"
          aria-label={t('Installer l’application')}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <img src="/img/icon-192.png" alt="" width="52" height="52" />
          <div className="installer-txt">
            <b>{t('Installe l’app TITAN')}</b>
            {mode === 'android' ? (
              <span>{t('Un raccourci sur ton écran d’accueil : planning et programmes en un geste.')}</span>
            ) : (
              <span>
                {t('Touche')}{' '}
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label={t('Partager')} role="img"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" /></svg>{' '}
                {t('puis « Sur l’écran d’accueil ».')}
              </span>
            )}
          </div>
          <div className="installer-btns">
            {mode === 'android' && <button className="btn sm" onClick={installer}>{t('Installer')}</button>}
            <button className="installer-x" onClick={fermer}>{mode === 'android' ? t('Plus tard') : t('OK')}</button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
