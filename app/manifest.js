// Fiche de l'application : permet d'installer le site sur l'écran d'accueil du téléphone, comme une app.
export default function manifest() {
  return {
    name: 'TITAN CLUB GYM',
    short_name: 'TITAN',
    description: 'Salle de sport à Grombalia : planning, tarifs, coach privé et espace adhérent.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0a0a0a',
    theme_color: '#0a0a0a',
    lang: 'fr',
    categories: ['sports', 'fitness', 'health'],
    icons: [
      { src: '/img/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/img/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Planning des cours', short_name: 'Planning', url: '/#planning', icons: [{ src: '/img/icon-192.png', sizes: '192x192' }] },
      { name: 'Espace adhérent', short_name: 'Mon espace', url: '/espace', icons: [{ src: '/img/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
