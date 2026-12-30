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
| `TITAN_TEST_LOGIN` | Facultatif : compte d’essai, sous la forme `matricule:nom`. Il ouvre l’espace adhérent sans passer par le fichier de la salle. À définir dans `.env.local` en local, et dans les variables d’environnement de l’hébergeur pour le site en ligne. Ne jamais l’écrire dans le code : le dépôt GitHub est public. |

## Où modifier le contenu

- `lib/data.js` : prix, planning, horaires, coachs, téléphone, liens.
- `lib/server/programmes.js` : programmes de l'espace adhérent (restent côté serveur).
- `public/img/` : photos, affiches, vidéo.

## Aperçus des exercices

Les aperçus animés viennent de [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) (licence MIT, 684 exercices sur un corps d'homme et un corps de femme). Ils sont affichés avec three.js par `lib/scene3d.js`, à l'aide du lecteur repris dans `lib/ttf/`. Seuls les mouvements utilisés par les programmes sont copiés dans `public/ttf/` (environ 37 Mo). Le grand aperçu montre les muscles qui travaillent et les erreurs fréquentes (traductions dans `lib/apercus-fr.js`).

Pour ajouter ou changer un mouvement : mets dans `lib/server/programmes.js` l'identifiant du catalogue TalktoFit dans « anim » (par exemple `barbell-bench-press`), récupère le dépôt TalktoFit sur ton ordinateur, puis lance `npm run apercus -- <dossier du dépôt>`. La commande recopie les fichiers nécessaires et réécrit `lib/apercus.json`.

Les machines et bancs (`public/ttf/equipment/gym-*`) viennent de [gym3d](https://github.com/devteamdrew/gym3d), licence MIT : les deux textes de licence sont dans `public/ttf/` et doivent y rester.

three.js a besoin que le navigateur sache afficher de la 3D (WebGL), ce qui est le cas par défaut partout ; si un navigateur l'a coupée, le site affiche un message à la place des aperçus.

## Espace adhérent

La connexion (matricule + nom) est vérifiée sur le serveur auprès de la feuille Google de la salle. Les programmes ne sont envoyés qu'après une connexion valide. Six essais ratés bloquent pendant dix minutes.
