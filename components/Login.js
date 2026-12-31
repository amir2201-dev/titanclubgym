'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CountUp, EASE, IconArrow } from './ui';
import { joursRestants, useT } from '@/lib/i18n';

const R = 78;
const C = 2 * Math.PI * R;

// Connexion adhérent : matricule + nom, vérifiés par le serveur.
export default function Login({ onSuccess, lien = true }) {
  const [mat, setMat] = useState('');
  const [nom, setNom] = useState('');
  const [etat, setEtat] = useState(null); // {loading} | {msg} | {abo}
  const { t, lang } = useT();

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('titanAbo') || 'null');
      if (s) { setMat(s.mat); setNom(s.nom); }
    } catch {}
  }, []);

  // Sur téléphone, le résultat est sous le formulaire : après la réponse, l'écran descend jusqu'à lui.
  const res = useRef(null);
  const resultat = etat?.abo || etat?.msg;
  useEffect(() => {
    if (!resultat || !res.current || !window.matchMedia('(max-width: 800px)').matches) return;
    const id = setTimeout(() => {
      const r = res.current.getBoundingClientRect();
      const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: window.scrollY + r.top - Math.max(84, (window.innerHeight - r.height) / 2), behavior: calme ? 'auto' : 'smooth' });
    }, 120);
    return () => clearTimeout(id);
  }, [resultat]);

  const submit = async (e) => {
    e.preventDefault();
    const m = mat.trim();
    const n = nom.trim();
    if (!m || !n) { setEtat({ msg: 'Écris ton matricule et ton nom.' }); return; }
    document.activeElement?.blur?.(); // referme le clavier du téléphone
    setEtat({ loading: true });
    try {
      const r = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mat: m, nom: n }),
      });
      const d = await r.json();
      if (!r.ok || !d.ok) { setEtat({ msg: d.msg || 'Réessaie plus tard.' }); return; }
      localStorage.setItem('titanAbo', JSON.stringify({ mat: m, nom: n }));
      setEtat({ abo: d.abo });
      onSuccess?.(d);
    } catch {
      setEtat({ msg: 'Pas de connexion. Réessaie.' });
    }
  };

  const d = etat?.abo;
  const pct = d ? Math.min(1, d.jours / 31) : 0;

  return (
    <div className="abo">
      <form className="form" onSubmit={submit} noValidate>
        <label htmlFor="aboMat">{t('Matricule (ton numéro à la salle)')}</label>
        <input id="aboMat" value={mat} onChange={(e) => setMat(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={8} placeholder={t('Ex : 7708')} autoComplete="off" />
        <label htmlFor="aboNom">{t('Ton nom ou prénom')}</label>
        <input id="aboNom" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={40} placeholder={t("Comme à l'inscription")} autoComplete="off" />
        <button className="btn wide" type="submit" disabled={etat?.loading}>
          {t(etat?.loading ? 'Vérification…' : 'Entrer dans mon espace')}
        </button>
        <p className="form-note">{t('Réservé aux adhérents. Tes programmes s’ouvrent seulement avec ton matricule et ton nom.')}</p>
      </form>

      <div className="abo-res" ref={res} aria-live="polite">
        <AnimatePresence mode="wait">
          {d ? (
            <motion.div key="ok" className={`ring${d.actif ? '' : ' fin'}`} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
              <svg viewBox="0 0 180 180" aria-hidden>
                <circle cx="90" cy="90" r={R} />
                <motion.circle
                  cx="90" cy="90" r={R}
                  className="arc"
                  strokeDasharray={C}
                  initial={{ strokeDashoffset: C }}
                  animate={{ strokeDashoffset: C * (1 - (d.actif ? pct : 0)) }}
                  transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
                />
              </svg>
              <div className="ring-in">
                <b><CountUp to={d.jours} /></b>
                <span>{joursRestants(d.jours, lang)}</span>
              </div>
              {d.actif ? (
                <p><b>{t(d.formule)}</b>{d.debut && d.fin ? t('du {a} au {b}', { a: d.debut, b: d.fin }) : null}</p>
              ) : (
                <p>{t('Ton abonnement est terminé. Renouvelle-le à la réception !')}</p>
              )}
              {lien && (
                <a className="btn" href="/espace">{t('Ouvrir mes programmes')} <IconArrow /></a>
              )}
            </motion.div>
          ) : etat?.msg ? (
            <motion.p key="msg" className="abo-msg" role="alert" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {t(etat.msg)}
            </motion.p>
          ) : (
            <motion.div key="idle" className="ring idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <svg viewBox="0 0 180 180" aria-hidden>
                <circle cx="90" cy="90" r={R} />
              </svg>
              <div className="ring-in"><b>?</b><span>{t('jours restants')}</span></div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
