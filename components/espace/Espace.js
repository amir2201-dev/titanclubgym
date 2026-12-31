'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Login from '../Login';
import { EASE, IconArrow } from '../ui';
import Figure, { GelContext, ProfilContext, useEtat3d } from './Figure';
import Player, { fmt } from './Player';
import { Langues, joursRestants, seancesTerminees, useT } from '@/lib/i18n';

const NIVEAUX = { 'Débutant': 1, 'Intermédiaire': 2, 'Avancé': 3 };

// Jauge de niveau : 1, 2 ou 3 barres allumées. « Tous niveaux » : les trois en clair.
function Niveau({ niveau }) {
  const n = NIVEAUX[niveau] || 0;
  const { t } = useT();
  return (
    <span className={`niv niv-${n}`}>
      <span className="niv-bars" aria-hidden>{[1, 2, 3].map((i) => <i key={i} className={n === 0 || i <= n ? 'on' : ''} />)}</span>
      {t(niveau)}
    </span>
  );
}

const cleHisto = (mat) => `titanSeances:${mat}`;
const lireHisto = (mat) => {
  try { return JSON.parse(localStorage.getItem(cleHisto(mat)) || '[]'); } catch { return []; }
};

function TopBar({ membre, onLogout }) {
  const { t } = useT();
  return (
    <header className="esp-top">
      <a className="brand" href="/" aria-label={t('Retour au site')}>
        <img src="/img/icon-192.png" alt="" width="42" height="42" />
        <span><b>TITAN</b><small>{t('ESPACE ADHÉRENT')}</small></span>
      </a>
      <div className="esp-top-r">
        <span className="esp-ver" dir="ltr" title={t('Date de cette version du site')}>v. {process.env.NEXT_PUBLIC_BUILD}</span>
        <Langues />
        <a href="/">{t('← Le site')}</a>
        {membre && <button onClick={onLogout}>{t('Se déconnecter')}</button>}
      </div>
    </header>
  );
}

export default function Espace() {
  const { t, lang, locale } = useT();
  const [etat, setEtat] = useState({ statut: 'chargement' });
  const [filtre, setFiltre] = useState('Tous');
  const [niv, setNiv] = useState('Tous');
  const e3d = useEtat3d();
  const [profil, setProfil] = useState('H'); // H = homme, F = femme : personnage affiché et programmes mis en avant
  useEffect(() => {
    try { const v = localStorage.getItem('titanProfil'); if (v === 'H' || v === 'F') setProfil(v); } catch {}
  }, []);
  const choisirProfil = (v) => { setProfil(v); try { localStorage.setItem('titanProfil', v); } catch {} };
  const [ouvert, setOuvert] = useState(null); // programme affiché
  const [seance, setSeance] = useState(null); // programme en cours
  const [histo, setHisto] = useState([]);

  const charger = useCallback(async () => {
    try {
      const r = await fetch(`/api/espace?lang=${lang}`, { cache: 'no-store' });
      if (!r.ok) { setEtat({ statut: 'ferme' }); return; }
      const d = await r.json();
      setEtat({ statut: 'ok', ...d });
      setHisto(lireHisto(d.membre.mat));
      // la fiche ouverte suit la langue
      setOuvert((o) => (o && d.programmes.find((p) => p.id === o.id)) || o);
    } catch {
      setEtat({ statut: 'ferme' });
    }
  }, [lang]);

  useEffect(() => { charger(); }, [charger]);

  const logout = async () => {
    await fetch('/api/logout', { method: 'POST' }).catch(() => {});
    setEtat({ statut: 'ferme' });
    setOuvert(null);
    setSeance(null);
  };

  const terminer = (prog, secondes) => {
    const suite = [{ id: prog.id, titre: prog.titre, sec: Math.round(secondes), le: new Date().toISOString() }, ...histo].slice(0, 200);
    setHisto(suite);
    try { localStorage.setItem(cleHisto(etat.membre.mat), JSON.stringify(suite)); } catch {}
  };

  const objectifs = useMemo(
    () => (etat.programmes ? ['Tous', ...new Set(etat.programmes.map((p) => p.cle))] : []),
    [etat.programmes],
  );

  if (etat.statut === 'chargement') {
    return (
      <div className="esp">
        <TopBar />
        <div className="esp-wait"><span className="loader" /></div>
      </div>
    );
  }

  if (etat.statut === 'ferme') {
    return (
      <div className="esp">
        <TopBar />
        <main className="esp-main">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <p className="esp-kicker"><i />{t('Accès réservé')}</p>
            <h1 className="esp-h1">{t('Espace')} <em>{t('adhérent')}</em></h1>
            <p className="esp-lead">{t('Entre ton matricule et ton nom pour ouvrir tes programmes d’entraînement.')}</p>
            <Login lien={false} onSuccess={charger} />
          </motion.div>
        </main>
      </div>
    );
  }

  const { membre, abo, programmes } = etat;
  // les programmes conseillés pour le profil passent devant ; tous restent accessibles
  const liste = programmes
    .filter((p) => (filtre === 'Tous' || p.cle === filtre) && (niv === 'Tous' || p.niveau === niv || p.niveau === 'Tous niveaux'))
    .sort((a, b) => (b.pour === profil) - (a.pour === profil));
  const series = (p) => p.exercices.reduce((a, e) => a + e.series, 0);
  const total = histo.reduce((a, h) => a + h.sec, 0);
  const faits = (id) => histo.filter((h) => h.id === id).length;

  return (
    <ProfilContext.Provider value={profil}>
    <div className="esp">
      <TopBar membre={membre} onLogout={logout} />
      <main className="esp-main">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <p className="esp-kicker"><i />{t('Matricule {n}', { n: membre.mat })}</p>
          <h1 className="esp-h1">{t('Salut')} <em>{membre.nom}</em></h1>

          <ul className="esp-stats">
            <li className={abo?.actif ? '' : 'fin'}>
              <b>{abo?.jours ?? 0}</b>
              <span>{joursRestants(abo?.jours ?? 0, lang)}{abo?.fin ? t(' · jusqu’au {d}', { d: abo.fin }) : ''}</span>
            </li>
            <li><b>{histo.length}</b><span>{seancesTerminees(histo.length, lang)}</span></li>
            <li><b>{Math.round(total / 60)}<small>{t('min')}</small></b><span>{t('d’entraînement au total')}</span></li>
          </ul>
        </motion.div>

        <div className="profil" role="group" aria-label={t('Ton profil')}>
          <span>{t('Ton profil')}<small>{t('Le personnage des aperçus et les programmes conseillés s’adaptent.')}</small></span>
          <div className="profil-choix">
            {[['H', 'Homme'], ['F', 'Femme']].map(([v, nom]) => (
              <button key={v} className={profil === v ? 'on' : ''} aria-pressed={profil === v} onClick={() => choisirProfil(v)}>
                {profil === v && <motion.i layoutId="profil-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <b>{t(nom)}</b>
              </button>
            ))}
          </div>
        </div>

        {e3d === 'absent' && (
          <p className="esp-alerte" role="status">
            <b>{t('Les aperçus 3D ne peuvent pas s’afficher.')}</b> {t('Ton navigateur a désactivé l’affichage 3D. Ferme-le complètement puis rouvre-le, ou ouvre le site dans un autre navigateur. Tes programmes et le chrono fonctionnent normalement.')}
          </p>
        )}

        <div className="esp-head">
          <h2>{t('Tes programmes')}</h2>
          <div className="esp-filtres">
            <div className="chips" role="group" aria-label={t('Objectif')}>
              <small>{t('Objectif')}</small>
              {objectifs.map((o) => (
                <button key={o} className={filtre === o ? 'on' : ''} aria-pressed={filtre === o} onClick={() => setFiltre(o)}>{o === 'Tous' ? t(o) : etat.programmes.find((p) => p.cle === o).objectif}</button>
              ))}
            </div>
            <div className="chips" role="group" aria-label={t('Niveau')}>
              <small>{t('Niveau')}</small>
              {['Tous', 'Débutant', 'Intermédiaire', 'Avancé'].map((o) => (
                <button key={o} className={niv === o ? 'on' : ''} aria-pressed={niv === o} onClick={() => setNiv(o)}>{t(o)}</button>
              ))}
            </div>
          </div>
        </div>

        {/* key={profil} : au changement de profil la liste est reposée d'un coup dans son nouvel ordre (fondu),
            au lieu de faire glisser les cartes les unes par-dessus les autres */}
        <GelContext.Provider value={Boolean(ouvert || seance)}>
        <motion.ul className="progs-grid" layout key={profil}>
          <AnimatePresence mode="popLayout">
            {liste.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.4, ease: EASE, delay: Math.min(i, 8) * 0.03 }}
              >
                <button className="prog-card" onClick={() => setOuvert(p)}>
                  {p.pour === profil && <span className="prog-reco">{t('Conseillé pour toi')}</span>}
                  <span className="prog-top">
                    <span className="prog-tag">{p.objectif}</span>
                    <Niveau niveau={p.niveau} />
                  </span>
                  <span className="prog-body">
                    <span className="prog-txt">
                      <h3>{p.titre}</h3>
                      <p>{p.resume}</p>
                    </span>
                    <Figure anim={p.exercices[p.vedette ?? 0].anim} className="fig-card" label={p.exercices[p.vedette ?? 0].nom} />
                  </span>
                  <span className="prog-muscles">
                    {p.muscles.slice(0, 3).map((m) => <i key={m}>{m}</i>)}
                    {p.muscles.length > 3 && <i className="plus">+{p.muscles.length - 3}</i>}
                  </span>
                  <span className="prog-meta">
                    <span><b>{p.minutes}</b> {t('min')}</span>
                    <span><b>{p.exercices.length}</b> {t('exercices')}</span>
                    <span><b>{series(p)}</b> {t('séries')}</span>
                    <span className="prog-mat">{p.materiel}</span>
                  </span>
                  <span className="prog-go">
                    {faits(p.id) > 0 ? t('Fait {n} fois · ', { n: faits(p.id) }) : ''}{t('Voir les exercices')} <IconArrow />
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        </GelContext.Provider>
        {liste.length === 0 && (
          <p className="esp-vide">{t('Aucun programme pour ce choix. Essaie un autre objectif ou un autre niveau.')}</p>
        )}

        {histo.length > 0 && (
          <section className="esp-histo">
            <h2>{t('Dernières séances')}</h2>
            <ul>
              {histo.slice(0, 5).map((h) => (
                <li key={h.le}>
                  <span>{new Date(h.le).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  <b>{programmes.find((p) => p.id === h.id)?.titre ?? h.titre}</b>
                  <em dir="ltr">{fmt(h.sec)}</em>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <AnimatePresence>
        {ouvert && !seance && (
          <motion.div className="sheet-bg" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOuvert(null)}>
            <motion.div
              className="sheet"
              role="dialog"
              aria-modal="true"
              aria-label={ouvert.titre}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="sheet-x" onClick={() => setOuvert(null)} aria-label={t('Fermer')}>✕</button>
              <span className="prog-top">
                <span className="prog-tag">{ouvert.objectif}</span>
                <Niveau niveau={ouvert.niveau} />
              </span>
              <h2>{ouvert.titre}</h2>
              <p className="sheet-lead">{ouvert.resume}</p>
              <p className="sheet-rythme">{ouvert.rythme}</p>
              <span className="prog-muscles">
                {ouvert.muscles.map((m) => <i key={m}>{m}</i>)}
                <i className="mat">{ouvert.materiel}</i>
              </span>
              <ol className="exos">
                {ouvert.exercices.map((ex, i) => (
                  <li key={i}>
                    <Figure anim={ex.anim} className="fig-row" label={ex.nom} loupe />
                    <div>
                      <i>{String(i + 1).padStart(2, '0')}</i>
                      <b>{ex.nom}</b>
                      <small>{ex.conseil}</small>
                    </div>
                    <span>
                      <bdi>{ex.series} × {ex.sec ? fmt(ex.sec) : ex.reps}</bdi>
                      {ex.repos > 0 && <em>{t('repos {n}s', { n: ex.repos })}</em>}
                    </span>
                  </li>
                ))}
              </ol>
              <button className="btn wide" onClick={() => setSeance(ouvert)}>{t('Démarrer la séance')} <IconArrow /></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {seance && (
          <Player
            key={seance.id}
            prog={seance}
            onFinish={(sec) => terminer(seance, sec)}
            onClose={() => { setSeance(null); setOuvert(null); }}
          />
        )}
      </AnimatePresence>
    </div>
    </ProfilContext.Provider>
  );
}
