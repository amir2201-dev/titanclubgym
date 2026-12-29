/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  // date de fabrication, affichée dans l'espace adhérent : elle permet de vérifier qu'on voit bien la dernière version
  env: { NEXT_PUBLIC_BUILD: new Date().toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) },
};

export default nextConfig;
