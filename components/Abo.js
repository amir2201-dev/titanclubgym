'use client';
import Login from './Login';
import { Reveal, SectionHead } from './ui';

export default function Abo() {
  return (
    <section className="sec" id="abo">
      <SectionHead no="06" title="Espace" accent="adhérent" note="Tes jours restants et tes programmes d’entraînement, avec chrono." />
      <Reveal>
        <Login />
      </Reveal>
    </section>
  );
}
