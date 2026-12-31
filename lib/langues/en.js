// Anglais. La clé est le texte français tel qu'il est écrit dans les composants.
// Un texte absent d'ici reste affiché en français.
const en = {
  // jours
  Dimanche: 'Sunday', Lundi: 'Monday', Mardi: 'Tuesday', Mercredi: 'Wednesday', Jeudi: 'Thursday', Vendredi: 'Friday', Samedi: 'Saturday',
  'Dim': 'Sun', 'Lun': 'Mon', 'Mar': 'Tue', 'Mer': 'Wed', 'Jeu': 'Thu', 'Ven': 'Fri', 'Sam': 'Sat',
  "Aujourd'hui": 'Today', Demain: 'Tomorrow',

  // barre du haut
  Planning: 'Timetable', Visite: 'Tour', Tarifs: 'Prices', Kids: 'Kids', 'Coach privé': 'Personal coach',
  'Espace adhérent': 'Member area', 'Accès': 'Find us', Coach: 'Coach',
  'TITAN CLUB GYM, haut de page': 'TITAN CLUB GYM, top of the page',
  'Fermer le menu': 'Close the menu', 'Ouvrir le menu': 'Open the menu', Raccourcis: 'Shortcuts', Langue: 'Language',
  'Ouvert · jusqu’à {h}': 'Open · until {h}', 'Fermé · ouvre à {h}': 'Closed · opens at {h}', 'Fermé · ouvre demain': 'Closed · opens tomorrow',

  // accueil
  'Salle de sport · Grombalia': 'Gym · Grombalia',
  'Prochain cours · {quand}': 'Next class · {quand}',
  'avec {coach}': 'with {coach}',
  'Musculation, cours collectifs, spinning, boxe, pilates et activités pour les enfants. Réserve ta place en un clic.':
    'Weight training, group classes, spinning, boxing, pilates and activities for children. Book your place in one click.',
  'Réserver le spinning': 'Book a spinning class',
  'cours par semaine': 'classes a week',
  '7j/7': '7/7',
  'ouvert toute la semaine': 'open every day',
  'pour commencer': 'to get started',
  DT: 'DT',

  // disciplines et cours
  Musculation: 'Weight training', Boxe: 'Boxing', 'Boxe adultes': 'Adult boxing', 'Boxe kids': 'Kids boxing',
  'Gymnastique kids': 'Kids gymnastics', '100% Abdos': '100% Abs',

  // planning
  'Planning§cours': 'Class', 'Planning§kids': 'Kids', 'Coach§titre': 'Personal',
  'des cours': 'timetable',
  'Choisis un jour. Le spinning se réserve en ligne.': 'Pick a day. Spinning is booked online.',
  'Jour de la semaine': 'Day of the week',
  'auj.': 'today',
  'Salle ouverte de {a} à {b}': 'Gym open from {a} to {b}',
  'Réserver': 'Book',
  'Affiche du programme du {jour}': 'Timetable poster for {jour}',

  // visite
  'de la salle': 'of the gym',
  'Comme si tu y étais.': 'As if you were there.',
  'Extérieur': 'Outside', 'Entrée': 'Entrance', Jardin: 'Garden', Accueil: 'Reception', Cardio: 'Cardio', Spinning: 'Spinning', 'Salle des cours': 'Class studio',
  'Vue panoramique : {zone}': 'Panoramic view: {zone}',
  '⇆ Glisse pour regarder autour': '⇆ Drag to look around',
  'Panorama précédent': 'Previous panorama', 'Panorama suivant': 'Next panorama',
  'La salle,': 'The gym,', 'zone par zone': 'area by area',
  '{n} photos · {z} zones. Elles défilent toutes seules : glisse pour aller plus vite.': '{n} photos · {z} areas. They scroll by themselves: drag to go faster.',
  'La visite en vidéo': 'The video tour',
  'Photos de la salle': 'Photos of the gym',

  // tarifs
  Nos: 'Our', tarifs: 'prices',
  'Accès libre à la salle.': 'Free access to the gym.',
  '½ mois': '½ month', '1 mois': '1 month', 'Pack famille': 'Family pack', '3 mois': '3 months', '6 mois': '6 months', '12 mois': '12 months',
  "15 jours d'accès libre": '15 days of free access',
  'Accès libre, boxe adultes incluse': 'Free access, adult boxing included',
  '1 mois accès libre, à partir de 2 personnes de la même famille': '1 month of free access, from 2 people of the same family',
  'Accès libre': 'Free access',
  'Accès libre, le meilleur prix': 'Free access, the best price',
  'DT / pers.': 'DT / person',
  '≈ 77 DT / mois': '≈ 77 DT / month', '≈ 73 DT / mois': '≈ 73 DT / month', '67,5 DT / mois': '67.5 DT / month',
  'Je m’inscris': 'Sign me up',
  'Programmes spécifiques': 'Special programmes', '· 1 mois': '· 1 month',
  '100% femmes': '100% women', 'Gym bac sport': 'Bac sport preparation', "Club d'enfants": "Children's club",
  'Gymnastique, taekwondo ou boxe kids': 'Gymnastics, taekwondo or kids boxing',
  'Assurance : 10 DT': 'Insurance: 10 DT',
  'À payer une seule fois, à la première inscription. Séance à l’unité : renseignez-vous à la réception.':
    'Paid only once, when you first sign up. Single session: ask at the reception.',

  // kids
  kids: 'timetable',
  'Le week-end · 50 DT / mois.': 'At the weekend · 50 DT / month.',
  'Gymnastique, taekwondo ou boxe : une activité au choix, chaque week-end.': 'Gymnastics, taekwondo or boxing: one activity of your choice, every weekend.',
  'Inscrire mon enfant': 'Sign up my child',

  // coach
  'privé': 'coach',
  'Un programme rien que pour toi.': 'A programme made just for you.',
  'Perte de poids': 'Weight loss', 'Prise de masse': 'Muscle gain', 'Remise en forme': 'Getting back in shape',
  'Préparation physique': 'Physical preparation', Autre: 'Other',
  'Matin (7h – 12h)': 'Morning (7 am – 12 pm)', 'Après-midi (12h – 17h)': 'Afternoon (12 pm – 5 pm)', 'Soir (17h – 22h)': 'Evening (5 pm – 10 pm)',
  'Choisis ton coach.': 'Choose your coach.', 'Écris ton nom et prénom.': 'Write your full name.', 'Choisis au moins un jour.': 'Choose at least one day.',
  'Ton coach': 'Your coach', 'Coaching privé': 'Personal coaching',
  'Choisis ton coach, ton objectif et tes disponibilités : on te confirme ta première séance sur WhatsApp.':
    'Choose your coach, your goal and when you are free: we confirm your first session on WhatsApp.',
  'Nom et prénom': 'Full name', 'Ex : Sami Ben Ali': 'E.g. Sami Ben Ali',
  Objectif: 'Goal', 'Jours préférés': 'Preferred days', 'Heure préférée': 'Preferred time',
  'Envoyer ma demande': 'Send my request', ' à {coach}': ' to {coach}',

  // espace adhérent (accueil)
  Espace: 'Member', 'adhérent': 'area',
  'Tes jours restants et tes programmes d’entraînement, avec chrono.': 'Your remaining days and your training programmes, with a timer.',
  'Matricule (ton numéro à la salle)': 'Member number (your number at the gym)', 'Ex : 7708': 'E.g. 7708',
  'Ton nom ou prénom': 'Your first or last name', "Comme à l'inscription": 'As written when you signed up',
  'Vérification…': 'Checking…', 'Entrer dans mon espace': 'Enter my area',
  'Réservé aux adhérents. Tes programmes s’ouvrent seulement avec ton matricule et ton nom.': 'Members only. Your programmes open only with your member number and your name.',
  'Écris ton matricule et ton nom.': 'Write your member number and your name.',
  'Réessaie plus tard.': 'Try again later.', 'Pas de connexion. Réessaie.': 'No connection. Try again.',
  'jours restants': 'days left',
  'du {a} au {b}': 'from {a} to {b}',
  'Ton abonnement est terminé. Renouvelle-le à la réception !': 'Your membership has ended. Renew it at the reception!',
  'Ouvrir mes programmes': 'Open my programmes',
  // réponses du serveur
  'Demande invalide.': 'Invalid request.',
  'Écris ton matricule (chiffres) et ton nom.': 'Write your member number (digits) and your name.',
  'Trop d’essais. Réessaie dans 10 minutes ou demande à la réception.': 'Too many attempts. Try again in 10 minutes or ask at the reception.',
  'La salle ne répond pas. Réessaie dans un instant.': 'The gym system is not answering. Try again in a moment.',
  'Abonnement introuvable. Vérifie ton matricule et ton nom, ou demande à la réception.': 'Membership not found. Check your member number and your name, or ask at the reception.',
  'Compte d’essai': 'Test account',

  // contact
  Horaires: 'Hours', '& accès': '& location',
  'Grombalia, Nabeul.': 'Grombalia, Nabeul.',
  'Carte TITAN CLUB GYM': 'TITAN CLUB GYM map',
  Appeler: 'Call', 'Photos et avis': 'Photos and reviews',
  'Itinéraire jusqu’à la salle': 'Directions to the gym',
  'Suis-nous': 'Follow us', 'Suis la salle': 'Follow the gym',

  // installation sur le téléphone
  'Installer l’application': 'Install the app', 'Installe l’app TITAN': 'Install the TITAN app',
  'Un raccourci sur ton écran d’accueil : planning et programmes en un geste.': 'A shortcut on your home screen: timetable and programmes in one tap.',
  Touche: 'Tap', Partager: 'Share', 'puis « Sur l’écran d’accueil ».': 'then “Add to Home Screen”.',
  Installer: 'Install', 'Plus tard': 'Later',

  // pied de page
  'Ta première séance commence par un message.': 'Your first session starts with a message.',
  'Écrire à la salle': 'Message the gym',
  'Remonter en haut de la page': 'Back to the top of the page',
  'Chargement du site': 'Loading the site',

  // espace adhérent
  'ESPACE ADHÉRENT': 'MEMBER AREA', 'Retour au site': 'Back to the site', 'Date de cette version du site': 'Date of this version of the site',
  '← Le site': '← The site', 'Se déconnecter': 'Log out',
  'Accès réservé': 'Members only',
  'Entre ton matricule et ton nom pour ouvrir tes programmes d’entraînement.': 'Enter your member number and your name to open your training programmes.',
  'Matricule {n}': 'Member number {n}', Salut: 'Hi',
  ' · jusqu’au {d}': ' · until {d}',
  'd’entraînement au total': 'of training in total',
  'Ton profil': 'Your profile',
  'Le personnage des aperçus et les programmes conseillés s’adaptent.': 'The character in the previews and the recommended programmes follow it.',
  Homme: 'Man', Femme: 'Woman',
  'Les aperçus 3D ne peuvent pas s’afficher.': 'The 3D previews cannot be shown.',
  'Ton navigateur a désactivé l’affichage 3D. Ferme-le complètement puis rouvre-le, ou ouvre le site dans un autre navigateur. Tes programmes et le chrono fonctionnent normalement.':
    'Your browser has turned off 3D display. Close it completely and open it again, or open the site in another browser. Your programmes and the timer work normally.',
  'Tes programmes': 'Your programmes', Niveau: 'Level', Tous: 'All',
  'Débutant': 'Beginner', 'Intermédiaire': 'Intermediate', 'Avancé': 'Advanced', 'Tous niveaux': 'All levels',
  'Conseillé pour toi': 'Recommended for you',
  exercices: 'exercises', 'séries': 'sets', min: 'min',
  'Fait {n} fois · ': 'Done {n} times · ', 'Voir les exercices': 'See the exercises',
  'Aucun programme pour ce choix. Essaie un autre objectif ou un autre niveau.': 'No programme for this choice. Try another goal or another level.',
  'Dernières séances': 'Latest sessions', Fermer: 'Close',
  'repos {n}s': 'rest {n}s', 'Démarrer la séance': 'Start the session',

  // séance
  'Séance : {titre}': 'Session: {titre}',
  'Terminé': 'Finished', 'En cours': 'Running', 'Prêt': 'Ready', 'En pause': 'Paused',
  'Quitter la séance': 'Leave the session', 'Séance terminée': 'Session finished',
  '{titre} · {n} séries. Enregistrée dans ton espace.': '{titre} · {n} sets. Saved in your area.',
  'Retour à mes programmes': 'Back to my programmes', Recommencer: 'Start again',
  '{n} exercices · environ {m} min': '{n} exercises · about {m} min',
  Repos: 'Rest', 'Exercice {i} / {n} · série {s} / {t}': 'Exercise {i} / {n} · set {s} / {t}',
  'Prêt ?': 'Ready?', 'Récupère': 'Recover',
  'On commence par : {nom}.': 'We start with: {nom}.', 'Ensuite : {x}': 'Next: {x}', '{nom}, série {n}': '{nom}, set {n}',
  'de repos': 'of rest', 'd’effort': 'of effort', 'répétitions': 'repetitions',
  'Exercice précédent': 'Previous exercise', 'Exercice suivant': 'Next exercise', 'Mettre en pause': 'Pause', 'Démarrer': 'Start',
  'Appuie sur ▶ pour lancer le chrono.': 'Press ▶ to start the timer.',
  'Série terminée ✓': 'Set done ✓', Passer: 'Skip', 'Passer le repos': 'Skip the rest', '+ 15 s': '+ 15 s',

  // aperçus 3D
  '3D coupée': '3D is off',
  'Aperçu simplifié : ton navigateur a coupé la 3D. Pour tourner autour du personnage et voir les erreurs fréquentes, active l’accélération graphique ou essaie un autre navigateur.':
    'Simplified preview: your browser has turned 3D off. To turn around the character and see the common mistakes, turn on graphics acceleration or try another browser.',
  'Ton navigateur a désactivé l’affichage 3D. Ferme-le complètement puis rouvre-le, ou essaie un autre navigateur.':
    'Your browser has turned off 3D display. Close it completely and open it again, or try another browser.',
  'Aperçu : {label}': 'Preview: {label}', 'Aperçu de l’exercice': 'Exercise preview', 'Aperçu': 'Preview',
  'Agrandir l’aperçu': 'Enlarge the preview',
  '⇆ Glisse pour tourner autour': '⇆ Drag to turn around',
  '✕ À éviter': '✕ Avoid this', '✓ Bon geste': '✓ Good form',
  'En vert, les muscles qui travaillent': 'In green, the muscles that work',
  'Angle de vue': 'Viewing angle', 'Conseillée': 'Recommended', Face: 'Front', 'Trois-quarts': 'Three-quarter', Profil: 'Side', Dos: 'Back',
  Vitesse: 'Speed', '0,5×': '0.5×', '1,5×': '1.5×',
  'Erreurs fréquentes': 'Common mistakes', Comparer: 'Compare',
  '✕ L’erreur': '✕ The mistake', '✓ Le bon geste': '✓ The right way',
};

export default en;
