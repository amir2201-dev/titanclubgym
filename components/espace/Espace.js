'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Login from '../Login';
import { EASE, IconArrow } from '../ui';
import Player, { fmt } from './Player';

const cleHisto = (mat) => `titanSeances:${mat}`;
const lireHisto = (mat) => {
  try { return JSON.parse(localStorage.getItem(cleHisto(mat)) || '[]'); } catch { return []; }
};

function TopBar({ membre, onLogout }) {
  return (
    <header className="esp-top">
      <a className="brand" href="/" aria-label="Retour au site">
        <img src="/img/icon-192.png" alt="" width="42" height="42" />
        <span><b>TITAN</b><small>ESPACE ADHÉRENT</small></span>
      </a>
      <div className="esp-top-r">
        <a href="/">← Le site</a>
        {membre && <button onClick={onLogout}>Se déconnecter</button>}
      </div>
    </header>
  );
}

export default function Espace() {
  const [etat, setEtat] = useState({ statut: 'chargement' });
  const [filtre, setFiltre] = useState('Tous');
  const [ouvert, setOuvert] = useState(null); // programme affiché
  const [seance, setSeance] = useState(null); // programme en cours
  const [histo, setHisto] = useState([]);

  const charger = useCallback(async () => {
    try {
      const r = await fetch('/api/espace', { cache: 'no-store' });
      if (!r.ok) { setEtat({ statut: 'ferme' }); return; }
      const d = await r.json();
      setEtat({ statut: 'ok', ...d });
      setHisto(lireHisto(d.membre.mat));
    } catch {
      setEtat({ statut: 'ferme' });
    }
  }, []);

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
    () => (etat.programmes ? ['Tous', ...new Set(etat.programmes.map((p) => p.objectif))] : []),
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
            <p className="esp-kicker"><i />Accès réservé</p>
            <h1 className="esp-h1">Espace <em>adhérent</em></h1>
            <p className="esp-lead">Entre ton matricule et ton nom pour ouvrir tes programmes d’entraînement.</p>
            <Login lien={false} onSuccess={charger} />
          </motion.div>
        </main>
      </div>
    );
  }

  const { membre, abo, programmes } = etat;
  const liste = filtre === 'Tous' ? programmes : programmes.filter((p) => p.objectif === filtre);
  const total = histo.reduce((a, h) => a + h.sec, 0);
  const faits = (id) => histo.filter((h) => h.id === id).length;

  return (
    <div className="esp">
      <TopBar membre={membre} onLogout={logout} />
      <main className="esp-main">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <p className="esp-kicker"><i />Matricule {membre.mat}</p>
          <h1 className="esp-h1">Salut <em>{membre.nom}</em></h1>

          <ul className="esp-stats">
            <li className={abo?.actif ? '' : 'fin'}>
              <b>{abo?.jours ?? 0}</b>
              <span>jour{abo?.jours > 1 ? 's' : ''} restant{abo?.jours > 1 ? 's' : ''}{abo?.fin ? ` · jusqu’au ${abo.fin}` : ''}</span>
            </li>
            <li><b>{histo.length}</b><span>séance{histo.length > 1 ? 's' : ''} terminée{histo.length > 1 ? 's' : ''}</span></li>
            <li><b>{Math.round(total / 60)}<small>min</small></b><span>d’entraînement au total</span></li>
          </ul>
        </motion.div>

        <div className="esp-head">
          <h2>Tes programmes</h2>
          <div className="chips">
            {objectifs.map((o) => (
              <button key={o} className={filtre === o ? 'on' : ''} onClick={() => setFiltre(o)}>{o}</button>
            ))}
          </div>
        </div>

        <motion.ul className="progs-grid" layout>
          <AnimatePresence mode="popLayout">
            {liste.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, ease: EASE, delay: i * 0.04 }}
              >
                <button className="prog-card" onClick={() => setOuvert(p)}>
                  <span className="prog-tag">{p.objectif}</span>
                  <h3>{p.titre}</h3>
                  <p>{p.resume}</p>
                  <span className="prog-meta">
                    <span><b>{p.minutes}</b> min</span>
                    <span><b>{p.exercices.length}</b> exercices</span>
                    <span>{p.niveau}</span>
                  </span>
                  <span className="prog-go">
                    {faits(p.id) > 0 ? `Fait ${faits(p.id)} fois · ` : ''}Voir les exercices <IconArrow />
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {histo.length > 0 && (
          <section className="esp-histo">
            <h2>Dernières séances</h2>
            <ul>
              {histo.slice(0, 5).map((h) => (
                <li key={h.le}>
                  <span>{new Date(h.le).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  <b>{h.titre}</b>
                  <em>{fmt(h.sec)}</em>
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
              <button className="sheet-x" onClick={() => setOuvert(null)} aria-label="Fermer">✕</button>
              <span className="prog-tag">{ouvert.objectif} · {ouvert.niveau}</span>
              <h2>{ouvert.titre}</h2>
              <p className="sheet-lead">{ouvert.resume}</p>
              <p className="sheet-rythme">{ouvert.rythme}</p>
              <ol className="exos">
                {ouvert.exercices.map((ex, i) => (
                  <li key={i}>
                    <i>{String(i + 1).padStart(2, '0')}</i>
                    <div>
                      <b>{ex.nom}</b>
                      <small>{ex.conseil}</small>
                    </div>
                    <span>
                      {ex.series} × {ex.sec ? fmt(ex.sec) : ex.reps}
                      {ex.repos > 0 && <em>repos {ex.repos}s</em>}
                    </span>
                  </li>
                ))}
              </ol>
              <button className="btn wide" onClick={() => setSeance(ouvert)}>Démarrer la séance <IconArrow /></button>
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
  );
}
