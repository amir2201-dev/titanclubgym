/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  // date de fabrication, affichée dans l'espace adhérent : elle permet de vérifier qu'on voit bien la dernière version
  // fichiers 3D et images : gardés une semaine par le navigateur, pour que la deuxième visite ne retélécharge rien
  async headers() {
    const duree = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }];
    return [{ source: '/ttf/:chemin*', headers: duree }, { source: '/apercus/:chemin*', headers: duree },
      { source: '/img/:chemin*', headers: duree }];
  },
  env: { NEXT_PUBLIC_BUILD: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) },
};

export default nextConfig;
