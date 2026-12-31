'use client';
import { motion } from 'motion/react';
import { PROGRAMMES, TARIFS, wa } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { CountUp, EASE, IconArrow, Reveal, SectionHead, Spot } from './ui';

export default function Tarifs() {
  const { t } = useT();
  return (
    <section className="sec" id="tarifs">
      <SectionHead no="03" title={t('Nos')} accent={t('tarifs')} note={t('Accès libre à la salle.')} />

      <div className="prices">
        {TARIFS.map((f, i) => (
          <motion.div
            key={f.nom}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 0.7, ease: EASE, delay: (i % 3) * 0.09 }}
            whileHover={{ y: -8 }}
          >
            <Spot className={`price${f.best ? ' best' : ''}`}>
              {f.badge && <span className="badge" dir="ltr">{f.badge}</span>}
              <h3>{t(f.nom)}</h3>
              <div className="v"><CountUp to={f.prix} /><small>{t(f.unite)}</small></div>
              <p>{t(f.detail)}</p>
              {f.parMois && <span className="per">{t(f.parMois)}</span>}
              <a href={wa(`je veux m'inscrire : formule ${f.nom}.`)} target="_blank" rel="noopener">
                {t('Je m’inscris')} <IconArrow />
              </a>
            </Spot>
          </motion.div>
        ))}
      </div>

      <Reveal as="h3" className="sub">{t('Programmes spécifiques')} <em>{t('· 1 mois')}</em></Reveal>
      <ul className="progs">
        {PROGRAMMES.map((p, i) => (
          <Reveal as="li" key={p.nom} delay={i * 0.06} y={20}>
            <div>
              <b>{t(p.nom)}</b>
              {p.detail && <small>{t(p.detail)}</small>}
            </div>
            <span><CountUp to={p.prix} /> <small>{t('DT')}</small></span>
          </Reveal>
        ))}
      </ul>

      <Reveal className="assur">
        <b>{t('Assurance : 10 DT')}</b>
        <span>{t('À payer une seule fois, à la première inscription. Séance à l’unité : renseignez-vous à la réception.')}</span>
      </Reveal>
    </section>
  );
}
