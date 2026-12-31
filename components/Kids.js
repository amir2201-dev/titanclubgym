'use client';
import { motion } from 'motion/react';
import { KIDS, wa } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { EASE, IconArrow, Reveal, SectionHead } from './ui';

export default function Kids() {
  const { t } = useT();
  return (
    <section className="sec kids-sec" id="kids">
      <SectionHead no="04" title={t('Planning§kids')} accent={t('kids')} note={t('Le week-end · 50 DT / mois.')} />
      <div className="kids">
        {KIDS.map((k, i) => (
          <motion.article
            key={k.jour}
            className="kday"
            initial={{ opacity: 0, y: 60, rotate: i ? 3 : -3 }}
            whileInView={{ opacity: 1, y: 0, rotate: i ? 1.2 : -1.2 }}
            whileHover={{ rotate: 0, scale: 1.02 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, ease: EASE, delay: i * 0.12 }}
          >
            <h3>{t(k.jour)}</h3>
            <ul>
              {k.cours.map(([h, n]) => (
                <li key={h}><time>{h}</time><b>{t(n)}</b></li>
              ))}
            </ul>
          </motion.article>
        ))}
        <Reveal className="kids-cta" delay={0.2}>
          <p>{t('Gymnastique, taekwondo ou boxe : une activité au choix, chaque week-end.')}</p>
          <a className="btn" href={wa('je veux inscrire mon enfant aux activités kids.')} target="_blank" rel="noopener">
            {t('Inscrire mon enfant')} <IconArrow />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
