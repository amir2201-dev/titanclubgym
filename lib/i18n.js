'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './langues/en';
import tn from './langues/tn';

// Trois langues : français (texte d'origine), anglais, tunisien.
// t('texte français') rend le texte dans la langue choisie ; {nom} est remplacé par la valeur donnée.
export const LANGUES = [
  { code: 'fr', nom: 'Français', html: 'fr', locale: 'fr-FR' },
  { code: 'en', nom: 'English', html: 'en', locale: 'en-GB' },
  { code: 'tn', nom: 'تونسي', html: 'ar-TN', locale: 'ar-TN', rtl: true },
];
const DICOS = { en, tn };
const CLE = 'titanLangue';

const remplir = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s);

const Ctx = createContext({ lang: 'fr', locale: 'fr-FR', setLang() {}, t: (s, vars) => remplir(s.split('§')[0], vars), heure: (h) => `${h}h` });
export const useT = () => useContext(Ctx);

export function LangueProvider({ children }) {
  const [lang, setEtat] = useState('fr');

  // la langue choisie est retrouvée à chaque visite
  useEffect(() => {
    try {
      const v = localStorage.getItem(CLE);
      if (v && v !== 'fr' && LANGUES.some((l) => l.code === v)) setEtat(v);
    } catch {}
  }, []);

  // sens de lecture : de droite à gauche pour le tunisien
  useEffect(() => {
    const l = LANGUES.find((x) => x.code === lang);
    document.documentElement.lang = l.html;
    document.documentElement.dir = l.rtl ? 'rtl' : 'ltr';
  }, [lang]);

  const setLang = useCallback((v) => {
    setEtat(v);
    try { localStorage.setItem(CLE, v); } catch {}
  }, []);

  const valeur = useMemo(() => {
    const dico = DICOS[lang];
    return {
      lang,
      locale: LANGUES.find((x) => x.code === lang).locale,
      setLang,
      // « Texte§contexte » : même mot français, traduction différente selon l'endroit (ex. un titre)
      t: (s, vars) => remplir((dico && dico[s]) ?? s.split('§')[0], vars),
      heure: (h) => (lang === 'fr' ? `${h}h` : `${h}:00`),
    };
  }, [lang, setLang]);

  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

// « 3 jours restants », « 1 séance terminée » : l'accord change selon la langue et le nombre.
const ar = (n, un, peu, beaucoup) => (n >= 3 && n <= 10 ? peu : n === 1 ? un : beaucoup);
export function joursRestants(n, lang) {
  if (lang === 'en') return n === 1 ? 'day left' : 'days left';
  if (lang === 'tn') return ar(n, 'نهار مازالك', 'أيام مازالولك', 'يوم مازالولك');
  return `jour${n > 1 ? 's' : ''} restant${n > 1 ? 's' : ''}`;
}
export function seancesTerminees(n, lang) {
  if (lang === 'en') return n === 1 ? 'session finished' : 'sessions finished';
  if (lang === 'tn') return ar(n, 'حصّة كمّلتها', 'حصص كمّلتهم', 'حصّة كمّلتهم');
  return `séance${n > 1 ? 's' : ''} terminée${n > 1 ? 's' : ''}`;
}

// ---------- drapeaux ----------
const etoile = (cx, cy, R, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / 5;
    const d = i % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
const ETOILE = etoile(33.2, 20, 4.6, 1.8);

const DRAPEAUX = {
  fr: (
    <>
      <rect width="20" height="40" fill="#0055a4" /><rect x="20" width="20" height="40" fill="#fff" /><rect x="40" width="20" height="40" fill="#ef4135" />
    </>
  ),
  en: (
    <>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="3" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7.5" />
    </>
  ),
  tn: (
    <>
      <rect width="60" height="40" fill="#e70013" />
      <circle cx="30" cy="20" r="10.5" fill="#fff" />
      <circle cx="30" cy="20" r="7.8" fill="#e70013" />
      <circle cx="32.2" cy="20" r="6.2" fill="#fff" />
      <polygon points={ETOILE} fill="#e70013" />
    </>
  ),
};

// Les trois drapeaux : un clic change la langue de tout le site.
export function Langues({ className = '' }) {
  const { lang, setLang, t } = useT();
  return (
    <div className={`langs ${className}`} role="group" aria-label={t('Langue')} dir="ltr">
      {LANGUES.map((l) => (
        <button
          key={l.code}
          type="button"
          className={lang === l.code ? 'on' : ''}
          aria-pressed={lang === l.code}
          aria-label={l.nom}
          title={l.nom}
          lang={l.html}
          onClick={() => setLang(l.code)}
        >
          <svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden>{DRAPEAUX[l.code]}</svg>
        </button>
      ))}
    </div>
  );
}
