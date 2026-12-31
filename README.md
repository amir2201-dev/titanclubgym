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

## Application sur le téléphone

Sur téléphone, une bannière propose d'installer le site sur l'écran d'accueil (`components/Installer.js`). Android : bouton « Installer ». iPhone (Safari) : la bannière montre le geste Partager puis « Sur l'écran d'accueil ». Après « Plus tard », elle revient une semaine après. Nom, couleurs et icônes de l'app : `app/manifest.js`.

## Langues

Le site est en français, anglais et tunisien (derja, lettres arabes, lecture de droite à gauche). Le visiteur choisit avec les trois drapeaux en haut ; son choix est gardé dans son navigateur.

- Le français est le texte d'origine, écrit dans les composants : `t('Texte français')`.
- `lib/langues/en.js` et `lib/langues/tn.js` donnent la traduction de chaque texte français. Un texte absent reste en français.
- Les programmes de l'espace adhérent sont traduits dans `lib/server/programmes-langues.js` (sur le serveur, comme les programmes).
- Les muscles et erreurs des aperçus 3D : `lib/apercus-fr.js` et `lib/apercus-tn.js`.
- Après un ajout de texte, ajouter sa ligne dans les deux fichiers de langue. Les messages WhatsApp envoyés à la salle restent en français.
- Les liens Instagram et Facebook sont dans `CONFIG` (`lib/data.js`).

## Aperçus des exercices

Les aperçus animés viennent de [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) (licence MIT, 684 exercices sur un corps d'homme et un corps de femme). Ils sont affichés avec three.js par `lib/scene3d.js`, à l'aide du lecteur repris dans `lib/ttf/`. Seuls les mouvements utilisés par les programmes sont copiés dans `public/ttf/` (environ 37 Mo). Le grand aperçu montre les muscles qui travaillent et les erreurs fréquentes (traductions dans `lib/apercus-fr.js`).

Pour ajouter ou changer un mouvement : mets dans `lib/server/programmes.js` l'identifiant du catalogue TalktoFit dans « anim » (par exemple `barbell-bench-press`), récupère le dépôt TalktoFit sur ton ordinateur, puis lance `npm run apercus -- <dossier du dépôt>`. La commande recopie les fichiers nécessaires et réécrit `lib/apercus.json`.

Les machines et bancs (`public/ttf/equipment/gym-*`) viennent de [gym3d](https://github.com/devteamdrew/gym3d), licence MIT : les deux textes de licence sont dans `public/ttf/` et doivent y rester.

three.js a besoin que le navigateur sache afficher de la 3D (WebGL), ce qui est le cas par défaut partout ; si un navigateur l'a coupée, le site affiche un message à la place des aperçus.

### Sans 3D : images de secours

Si le navigateur du visiteur a coupé la 3D (WebGL), les aperçus jouent des images enregistrées du même mouvement (`public/apercus`, lues par `lib/scene2d.js`). Le grand aperçu, lui, reste une vraie 3D : il est dessiné par le moteur du site (`lib/rendu-logiciel.js`, sans WebGL), avec la rotation et les erreurs fréquentes.

Après avoir ajouté ou changé un mouvement, refaire ces images : lancer le site (`npm run start`), puis `npm run apercus-images -- http://localhost:3000` (il faut Chrome sur le PC).

## Espace adhérent

La connexion (matricule + nom) est vérifiée sur le serveur auprès de la feuille Google de la salle. Les programmes ne sont envoyés qu'après une connexion valide. Six essais ratés bloquent pendant dix minutes.
