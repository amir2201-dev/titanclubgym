# titanclubgym

Site de **TITAN CLUB GYM** (Grombalia, Tunisie) : planning des cours, visite de la salle, tarifs, coach privé, horaires et accès, plus un espace adhérent avec programmes d'entraînement et chrono.

Next.js (App Router) + Motion + Lenis.

## Lancer le site

```bash
npm install
npm run dev        # développement, http://localhost:3000
npm run build      # version rapide (production)
npm start
```

## Variables d'environnement

À mettre dans `.env.local` en local et dans les réglages de l'hébergeur en ligne. Ce fichier n'est jamais envoyé sur GitHub.

| Variable | Rôle |
|---|---|
| `SESSION_SECRET` | Obligatoire en ligne. Longue chaîne aléatoire qui signe la session des adhérents. |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site (sitemap, robots, llms.txt). Par défaut `https://titanclubgym.netlify.app`. |
| `TITAN_TEST_LOGIN` | Facultatif, pour les essais en local seulement : `matricule:nom` (exemple `9999:Test`). Ne pas définir en ligne. |

## Où modifier le contenu

- `lib/data.js` : prix, planning, horaires, coachs, téléphone, liens.
- `lib/server/programmes.js` : programmes de l'espace adhérent (restent côté serveur).
- `public/img/` : photos, affiches, vidéo.

## Aperçus des exercices

Les personnages animés sont des planches d'images fabriquées à l'avance dans `public/apercus/`, donc le site n'a besoin d'aucune 3D dans le navigateur. Après avoir modifié un mouvement (`lib/figure.mjs`) ou l'apparence des personnages (`lib/scene3d.js`), relancer :

```bash
npm run apercus
```

Cela demande Google Chrome sur la machine (chemin modifiable avec `CHROME_PATH`).

## Espace adhérent

La connexion (matricule + nom) est vérifiée sur le serveur auprès de la feuille Google de la salle. Les programmes ne sont envoyés qu'après une connexion valide. Six essais ratés bloquent pendant dix minutes.
