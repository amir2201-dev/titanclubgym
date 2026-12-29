'use client';
import { motion } from 'motion/react';
import { PROGRAMMES, TARIFS, wa } from '@/lib/data';
import { CountUp, EASE, IconArrow, Reveal, SectionHead, Spot } from './ui';

export default function Tarifs() {
  return (
    <section className="sec" id="tarifs">
      <SectionHead no="03" title="Nos" accent="tarifs" note="Accès libre à la salle." />

      <div className="prices">
        {TARIFS.map((t, i) => (
          <motion.div
            key={t.nom}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 0.7, ease: EASE, delay: (i % 3) * 0.09 }}
            whileHover={{ y: -8 }}
          >
            <Spot className={`price${t.best ? ' best' : ''}`}>
              {t.badge && <span className="badge">{t.badge}</span>}
              <h3>{t.nom}</h3>
              <div className="v"><CountUp to={t.prix} /><small>{t.unite}</small></div>
              <p>{t.detail}</p>
              {t.parMois && <span className="per">{t.parMois}</span>}
              <a href={wa(`je veux m'inscrire : formule ${t.nom}.`)} target="_blank" rel="noopener">
                Je m’inscris <IconArrow />
              </a>
            </Spot>
          </motion.div>
        ))}
      </div>

      <Reveal as="h3" className="sub">Programmes spécifiques <em>· 1 mois</em></Reveal>
      <ul className="progs">
        {PROGRAMMES.map((p, i) => (
          <Reveal as="li" key={p.nom} delay={i * 0.06} y={20}>
            <div>
              <b>{p.nom}</b>
              {p.detail && <small>{p.detail}</small>}
            </div>
            <span><CountUp to={p.prix} /> <small>DT</small></span>
          </Reveal>
        ))}
      </ul>

      <Reveal className="assur">
        <b>Assurance : 10 DT</b>
        <span>À payer une seule fois, à la première inscription. Séance à l’unité : renseignez-vous à la réception.</span>
      </Reveal>
    </section>
  );
}
