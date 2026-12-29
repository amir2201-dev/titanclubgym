import { Barlow_Condensed, Manrope } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import { SITE_URL } from '@/lib/site';

const display = Barlow_Condensed({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['600', '800', '900'],
  style: ['normal', 'italic'],
});

const body = Manrope({
  variable: '--font-body',
  subsets: ['latin'],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_TN',
    siteName: 'TITAN CLUB GYM',
    title: 'TITAN CLUB GYM Grombalia',
    description: 'Salle de sport à Grombalia : planning, tarifs, spinning, coach privé, visite de la salle.',
    images: [{ url: '/img/logo.jpg', width: 600, height: 600, alt: 'TITAN CLUB GYM' }],
  },
  title: 'TITAN CLUB GYM Grombalia : salle de sport, planning, tarifs',
  description:
    'TITAN CLUB GYM, salle de sport à Grombalia (Nabeul) : musculation, cardio, spinning, boxe, cours collectifs, activités kids. Planning, horaires, tarifs, coach privé.',
};

export const viewport = { themeColor: '#0a0a0a' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body>
        <noscript><style>{'.loader-screen{display:none}'}</style></noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
