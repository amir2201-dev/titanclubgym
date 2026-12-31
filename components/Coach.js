'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COACHS, CONFIG, JOURS, ORDRE } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { EASE, IconWa, Reveal, SectionHead } from './ui';

const OBJECTIFS = ['Perte de poids', 'Prise de masse', 'Remise en forme', 'Préparation physique', 'Boxe', 'Autre'];
const HEURES = ['Matin (7h – 12h)', 'Après-midi (12h – 17h)', 'Soir (17h – 22h)'];

function Chips({ items, value, onPick, label }) {
  const multi = Array.isArray(value);
  const { t } = useT();
  return (
    <div className="chips" role="group" aria-label={label}>
      {items.map((it) => {
        const on = multi ? value.includes(it) : value === it;
        return (
          <motion.button type="button" key={it} className={on ? 'on' : ''} aria-pressed={on} whileTap={{ scale: 0.92 }} onClick={() => onPick(it)}>
            {t(it)}
          </motion.button>
        );
      })}
    </div>
  );
}

export default function Coach() {
  const [coach, setCoach] = useState(null);
  const [nom, setNom] = useState('');
  const [objectif, setObjectif] = useState(OBJECTIFS[0]);
  const [jours, setJours] = useState([]);
  const [heure, setHeure] = useState(HEURES[2]);
  const [err, setErr] = useState('');
  const { t } = useT();

  const pick = (c) => {
    setCoach(c.nom);
    if (c.role === 'Boxe') setObjectif('Boxe');
  };
  const toggleJour = (j) => setJours((a) => (a.includes(j) ? a.filter((x) => x !== j) : [...a, j]));

  const submit = (e) => {
    e.preventDefault();
    const n = nom.trim();
    const pb = !coach ? 'Choisis ton coach.' : n.length < 3 ? 'Écris ton nom et prénom.' : !jours.length ? 'Choisis au moins un jour.' : '';
    setErr(pb);
    if (pb) return;
    const msg =
      'Bonjour TITAN CLUB GYM, je souhaite réserver un coach privé.\n' +
      `• Coach : ${coach}\n• Nom : ${n}\n• Objectif : ${objectif}\n• Jours : ${jours.join(', ')}\n• Heure : ${heure}`;
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  return (
    <section className="sec" id="coach">
      <SectionHead no="05" title={t('Coach§titre')} accent={t('privé')} note={t('Un programme rien que pour toi.')} />

      <div className="coach">
        <div className="coach-grid" role="group" aria-label={t('Ton coach')}>
          {COACHS.map((c, i) => (
            <motion.button
              type="button"
              key={c.nom}
              className={`coach-card${coach === c.nom ? ' on' : ''}`}
              aria-pressed={coach === c.nom}
              onClick={() => pick(c)}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.7, ease: EASE, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.97 }}
            >
              <img src={c.img} alt={`Coach ${c.nom}`} width="400" height="400" loading="lazy" />
              <span className="coach-name"><b>{t(c.nom)}</b><small>{t(c.role)}</small></span>
              <AnimatePresence>
                {coach === c.nom && (
                  <motion.span
                    className="tick"
                    initial={{ scale: 0, rotate: -40 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  >
                    ✓
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>

        <Reveal as="form" className="form" delay={0.1} onSubmit={submit} noValidate>
          <p className="form-lead">
            {t('Choisis ton coach, ton objectif et tes disponibilités : on te confirme ta première séance sur WhatsApp.')}
          </p>

          <label htmlFor="cfNom">{t('Nom et prénom')}</label>
          <input id="cfNom" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={60} placeholder={t('Ex : Sami Ben Ali')} autoComplete="name" />

          <label>{t('Objectif')}</label>
          <Chips items={OBJECTIFS} value={objectif} onPick={setObjectif} label={t('Objectif')} />

          <label>{t('Jours préférés')}</label>
          <Chips items={ORDRE.map((d) => JOURS[d])} value={jours} onPick={toggleJour} label={t('Jours préférés')} />

          <label>{t('Heure préférée')}</label>
          <Chips items={HEURES} value={heure} onPick={setHeure} label={t('Heure préférée')} />

          <AnimatePresence>
            {err && (
              <motion.p className="err" role="alert" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} exit={{ opacity: 0 }}>
                {t(err)}
              </motion.p>
            )}
          </AnimatePresence>

          <button className="btn wide" type="submit">
            <IconWa /> {t('Envoyer ma demande')}{coach ? t(' à {coach}', { coach: t(coach) }) : ''}
          </button>
        </Reveal>
      </div>
    </section>
  );
}
