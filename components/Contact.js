'use client';
import { motion } from 'motion/react';
import { CONFIG, HORAIRES, JOURS, ORDRE, wa } from '@/lib/data';
import { openState, useClock } from '@/lib/useClock';
import { useT } from '@/lib/i18n';
import { EASE, IconArrow, IconFb, IconInsta, IconPhone, IconPin, IconWa, Reveal, SectionHead } from './ui';

export default function Contact() {
  const now = useClock();
  const today = now ? now.getDay() : null;
  const tr = useT();
  const { t, heure } = tr;
  const etat = openState(now, tr);

  return (
    <section className="sec" id="contact">
      <SectionHead no="07" title={t('Horaires')} accent={t('& accès')} note={t('Grombalia, Nabeul.')} />

      <div className="contact">
        <Reveal className="hours" id="horaires">
          {etat && <p className={`live big${etat.open ? ' on' : ''}`}><i />{etat.text}</p>}
          <ul>
            {ORDRE.map((d, i) => (
              <motion.li
                key={d}
                className={d === today ? 'today' : ''}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: EASE, delay: i * 0.05 }}
              >
                <span>{t(JOURS[d])}</span>
                <i />
                <b dir="ltr">{heure(HORAIRES[d][0])} – {heure(HORAIRES[d][1])}</b>
              </motion.li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="map-col" delay={0.12}>
          <div className="map">
            <iframe
              title={t('Carte TITAN CLUB GYM')}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${CONFIG.gps}&z=16&output=embed`}
            />
          </div>
          <div className="lines">
            <a href={wa()} target="_blank" rel="noopener"><IconWa /><span><b>WhatsApp</b><small dir="ltr">{CONFIG.tel}</small></span></a>
            <a href={`tel:+${CONFIG.whatsapp}`}><IconPhone /><span><b>{t('Appeler')}</b><small dir="ltr">{CONFIG.tel}</small></span></a>
            <a href={CONFIG.maps} target="_blank" rel="noopener"><IconPin /><span><b>Google Maps</b><small>{t('Photos et avis')}</small></span></a>
          </div>
          <div className="lines deux">
            <a href={CONFIG.instagram} target="_blank" rel="noopener"><IconInsta /><span><b>Instagram</b><small dir="ltr">@titan.club.gym</small></span></a>
            <a href={CONFIG.facebook} target="_blank" rel="noopener"><IconFb /><span><b>Facebook</b><small>{t('Suis la salle')}</small></span></a>
          </div>
          <a className="btn wide" href={`https://www.google.com/maps/dir/?api=1&destination=${CONFIG.gps}`} target="_blank" rel="noopener">
            {t('Itinéraire jusqu’à la salle')} <IconArrow />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
