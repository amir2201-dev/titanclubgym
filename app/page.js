import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Marquee from '@/components/Marquee';
import Planning from '@/components/Planning';
import Visite from '@/components/Visite';
import Tarifs from '@/components/Tarifs';
import Kids from '@/components/Kids';
import Coach from '@/components/Coach';
import Abo from '@/components/Abo';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import { CONFIG, HORAIRES } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const [lat, lng] = CONFIG.gps.split(',').map(Number);

// Données structurées pour Google : type de lieu, horaires, téléphone, position.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ExerciseGym',
  name: 'TITAN CLUB GYM',
  slogan: 'Stronger than yesterday',
  url: SITE_URL,
  image: `${SITE_URL}/img/logo.jpg`,
  telephone: `+${CONFIG.whatsapp}`,
  priceRange: '50–810 DT',
  address: { '@type': 'PostalAddress', addressLocality: 'Grombalia', addressRegion: 'Nabeul', addressCountry: 'TN' },
  geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng },
  hasMap: CONFIG.maps,
  sameAs: [CONFIG.instagram, CONFIG.facebook],
  openingHoursSpecification: Object.entries(HORAIRES).map(([d, [o, c]]) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: DAYS[d],
    opens: `${String(o).padStart(2, '0')}:00`,
    closes: `${String(c).padStart(2, '0')}:00`,
  })),
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Planning />
        <Visite />
        <Tarifs />
        <Kids />
        <Coach />
        <Abo />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
