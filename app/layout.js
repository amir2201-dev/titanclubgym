import { Barlow_Condensed, Manrope } from 'next/font/google';
import localFont from 'next/font/local';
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

// Lettres arabes (tunisien). La police est limitée aux lettres arabes : le navigateur ne la télécharge
// que si la page en affiche, et les lettres latines gardent leurs polices habituelles.
const arabe = localFont({
  src: './fonts/cairo-arabe.woff2',
  variable: '--font-ar',
  weight: '400 900',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC' }],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'TITAN CLUB GYM',
  appleWebApp: { capable: true, title: 'TITAN', statusBarStyle: 'black-translucent' },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_TN',
    alternateLocale: ['en_GB', 'ar_TN'],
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
    <html lang="fr" className={`${display.variable} ${body.variable} ${arabe.variable}`}>
      <body>
        <noscript><style>{'.loader-screen{display:none}'}</style></noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
