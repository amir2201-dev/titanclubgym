import { SITE_URL } from '@/lib/site';

// Une seule page publique. L'espace adhérent est privé : il n'est pas listé.
export default function sitemap() {
  return [{ url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 }];
}
