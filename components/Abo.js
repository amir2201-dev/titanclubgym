'use client';
import Login from './Login';
import { useT } from '@/lib/i18n';
import { Reveal, SectionHead } from './ui';

export default function Abo() {
  const { t } = useT();
  return (
    <section className="sec" id="abo">
      <SectionHead no="06" title={t('Espace')} accent={t('adhérent')} note={t('Tes jours restants et tes programmes d’entraînement, avec chrono.')} />
      <Reveal>
        <Login />
      </Reveal>
    </section>
  );
}
