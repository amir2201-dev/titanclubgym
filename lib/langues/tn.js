// Tunisien (derja), écrit en lettres arabes. La clé est le texte français des composants.
// Les noms de cours (HIIT, Spinning, Pilates…) restent comme sur les affiches de la salle.
// Un texte absent d'ici reste affiché en français.
const tn = {
  // jours
  Dimanche: 'الأحد', Lundi: 'الإثنين', Mardi: 'الثلاثاء', Mercredi: 'الأربعاء', Jeudi: 'الخميس', Vendredi: 'الجمعة', Samedi: 'السبت',
  Dim: 'الأحد', Lun: 'الإثنين', Mar: 'الثلاثاء', Mer: 'الأربعاء', Jeu: 'الخميس', Ven: 'الجمعة', Sam: 'السبت',
  "Aujourd'hui": 'اليوم', Demain: 'غدوة',

  // coachs
  Nidhal: 'نضال', Maryem: 'مريم', Dorra: 'درّة', Amine: 'أمين', Wiem: 'وئام', Firas: 'فراس', Salah: 'صالح',

  // barre du haut
  Planning: 'البرنامج', Visite: 'شوف الصالة', Tarifs: 'الأسوام', Kids: 'الصغار', 'Coach privé': 'كوتش خاص',
  'Espace adhérent': 'فضاء المنخرطين', 'Accès': 'العنوان', Coach: 'الكوتش',
  'TITAN CLUB GYM, haut de page': 'TITAN CLUB GYM، أرجع للفوق',
  'Fermer le menu': 'سكّر القائمة', 'Ouvrir le menu': 'حلّ القائمة', Raccourcis: 'روابط سريعة', Langue: 'اللغة',
  'Ouvert · jusqu’à {h}': 'محلول · حتى لـ {h}', 'Fermé · ouvre à {h}': 'مسكّر · يحلّ مع {h}', 'Fermé · ouvre demain': 'مسكّر · يحلّ غدوة',

  // accueil
  Grombalia: 'قرمبالية',
  'Salle de sport · Grombalia': 'صالة رياضة · قرمبالية',
  'Prochain cours · {quand}': 'الحصّة الجاية · {quand}',
  'avec {coach}': 'مع {coach}',
  'Musculation, cours collectifs, spinning, boxe, pilates et activités pour les enfants. Réserve ta place en un clic.':
    'تقوية العضلات، حصص جماعية، Spinning، بوكس، Pilates ونشاطات للصغار. أحجز بلاصتك بكليك واحد.',
  'Réserver le spinning': 'أحجز حصّة Spinning',
  'cours par semaine': 'حصّة في الأسبوع',
  '7j/7': '7/7',
  'ouvert toute la semaine': 'محلول كل يوم',
  'pour commencer': 'باش تبدا',
  DT: 'د.ت',

  // disciplines et cours
  Musculation: 'تقوية العضلات', Boxe: 'بوكس', 'Boxe adultes': 'بوكس للكبار', 'Boxe kids': 'بوكس للصغار',
  'Gymnastique kids': 'جمباز للصغار', Taekwondo: 'تايكواندو',

  // planning
  'Planning§cours': 'برنامج', 'Planning§kids': 'برنامج', 'Visite§titre': 'دورة', 'Coach§titre': 'كوتش',
  'des cours': 'الحصص',
  'Choisis un jour. Le spinning se réserve en ligne.': 'إختار النهار إلّي يساعدك. حصّة Spinning تتحجز على الأنترنات.',
  'Jour de la semaine': 'أيام الأسبوع',
  'auj.': 'اليوم',
  'Salle ouverte de {a} à {b}': 'الصالة محلولة من {a} لـ {b}',
  'Réserver': 'أحجز',
  'Affiche du programme du {jour}': 'أفيش برنامج نهار {jour}',

  // visite
  'de la salle': 'في الصالة',
  'Comme si tu y étais.': 'كاينّك موجود غادي.',
  'Extérieur': 'البرّا', 'Entrée': 'المدخل', Jardin: 'الجنينة', Accueil: 'الاستقبال', Cardio: 'كارديو', 'Salle des cours': 'صالة الحصص',
  'Vue panoramique : {zone}': 'تصويرة بانوراما: {zone}',
  '⇆ Glisse pour regarder autour': '⇆ حرّك التصويرة باش تشوف الكل',
  'Panorama précédent': 'البانوراما إلّي قبلها', 'Panorama suivant': 'البانوراما إلّي بعدها',
  'La salle,': 'الصالة،', 'zone par zone': 'بلاصة بلاصة',
  '{n} photos · {z} zones. Elles défilent toutes seules : glisse pour aller plus vite.': '{n} تصويرة · {z} بلايص. التصاور تتعدّى وحدها: حرّكهم بيدك كان تحب تزرب.',
  'La visite en vidéo': 'دورة في الصالة بالفيديو',
  'Photos de la salle': 'تصاور الصالة',

  // tarifs
  Nos: 'الأسوام', tarifs: 'متاعنا',
  'Accès libre à la salle.': 'تدخل للصالة وقت ما تحب.',
  '½ mois': 'نصف شهر', '1 mois': 'شهر', 'Pack famille': 'باك العايلة', '3 mois': '3 شهور', '6 mois': '6 شهور', '12 mois': '12 شهر',
  "15 jours d'accès libre": '15 يوم، تدخل وقت ما تحب',
  'Accès libre, boxe adultes incluse': 'تدخل وقت ما تحب، وبوكس الكبار معاهم',
  '1 mois accès libre, à partir de 2 personnes de la même famille': 'شهر تدخل فيه وقت ما تحب، كي تكونو زوز ولا أكثر من نفس العايلة',
  'Accès libre': 'تدخل وقت ما تحب',
  'Accès libre, le meilleur prix': 'تدخل وقت ما تحب، وهذا أحسن سوم',
  'DT / pers.': 'د.ت للواحد',
  '≈ 77 DT / mois': '≈ 77 د.ت في الشهر', '≈ 73 DT / mois': '≈ 73 د.ت في الشهر', '67,5 DT / mois': '67,5 د.ت في الشهر',
  'Je m’inscris': 'نحب نسجّل',
  'Programmes spécifiques': 'برامج خاصّة', '· 1 mois': '· شهر',
  '100% femmes': '100% نساء', 'Gym bac sport': 'تحضير باك سبور', "Club d'enfants": 'نادي الصغار',
  'Gymnastique, taekwondo ou boxe kids': 'جمباز، تايكواندو ولا بوكس للصغار',
  'Assurance : 10 DT': 'التأمين: 10 د.ت',
  'À payer une seule fois, à la première inscription. Séance à l’unité : renseignez-vous à la réception.':
    'تخلّصو مرّة برك، وقت أوّل تسجيل. تحب تخلّص حصّة وحدة؟ إسأل في الاستقبال.',

  // kids
  kids: 'الصغار',
  'Le week-end · 50 DT / mois.': 'السبت والأحد · 50 د.ت في الشهر.',
  'Gymnastique, taekwondo ou boxe : une activité au choix, chaque week-end.': 'جمباز، تايكواندو ولا بوكس: نشاط واحد تختارو، كل سبت وأحد.',
  'Inscrire mon enfant': 'نسجّل صغيري',

  // coach
  'privé': 'خاص',
  'Un programme rien que pour toi.': 'برنامج معمول ليك إنت برك.',
  'Perte de poids': 'تنقيص الوزن', 'Prise de masse': 'تكبير العضلات', 'Remise en forme': 'رجوع للفورمة',
  'Préparation physique': 'تحضير بدني', Autre: 'حاجة أخرى',
  'Matin (7h – 12h)': 'الصباح (من 7 لـ 12)', 'Après-midi (12h – 17h)': 'العشيّة (من 12 لـ 17)', 'Soir (17h – 22h)': 'الليل (من 17 لـ 22)',
  'Choisis ton coach.': 'إختار الكوتش متاعك.', 'Écris ton nom et prénom.': 'أكتب إسمك ولقبك.', 'Choisis au moins un jour.': 'إختار نهار واحد على الأقل.',
  'Ton coach': 'الكوتش متاعك', 'Coaching privé': 'كوتشينغ خاص',
  'Choisis ton coach, ton objectif et tes disponibilités : on te confirme ta première séance sur WhatsApp.':
    'إختار الكوتش، الهدف متاعك والأوقات إلّي تساعدك: ونأكّدولك أوّل حصّة على الواتساب.',
  'Nom et prénom': 'الإسم واللقب', 'Ex : Sami Ben Ali': 'مثلا: سامي بن علي',
  Objectif: 'الهدف', 'Jours préférés': 'الأيام إلّي تساعدك', 'Heure préférée': 'الوقت إلّي يساعدك',
  'Envoyer ma demande': 'أبعث الطلب', ' à {coach}': ' لـ {coach}',

  // espace adhérent (accueil)
  Espace: 'فضاء', 'adhérent': 'المنخرطين',
  'Tes jours restants et tes programmes d’entraînement, avec chrono.': 'الأيام إلّي مازالولك وبرامج التمرين متاعك، بالكرونو.',
  'Matricule (ton numéro à la salle)': 'الماتريكيل (النومرو متاعك في الصالة)', 'Ex : 7708': 'مثلا: 7708',
  'Ton nom ou prénom': 'إسمك ولا لقبك', "Comme à l'inscription": 'كيما كتبتو وقت التسجيل',
  'Vérification…': 'قاعدين نثبّتو…', 'Entrer dans mon espace': 'أدخل للفضاء متاعي',
  'Réservé aux adhérents. Tes programmes s’ouvrent seulement avec ton matricule et ton nom.': 'للمنخرطين برك. البرامج متاعك ما تتحلّ كان بالماتريكيل وإسمك.',
  'Écris ton matricule et ton nom.': 'أكتب الماتريكيل وإسمك.',
  'Réessaie plus tard.': 'عاود جرّب من بعد.', 'Pas de connexion. Réessaie.': 'ما فمّاش أنترنات. عاود جرّب.',
  'jours restants': 'الأيام إلّي مازالو',
  'du {a} au {b}': 'من {a} لـ {b}',
  'Ton abonnement est terminé. Renouvelle-le à la réception !': 'الاشتراك متاعك وفى. جدّدو في الاستقبال!',
  'Ouvrir mes programmes': 'حلّ البرامج متاعي',
  // réponses du serveur
  'Demande invalide.': 'الطلب موش صحيح.',
  'Écris ton matricule (chiffres) et ton nom.': 'أكتب الماتريكيل (بالأرقام) وإسمك.',
  'Trop d’essais. Réessaie dans 10 minutes ou demande à la réception.': 'جرّبت برشا مرّات. عاود بعد 10 دقايق ولا إسأل في الاستقبال.',
  'La salle ne répond pas. Réessaie dans un instant.': 'السيستام متاع الصالة ما يجاوبش. عاود جرّب بعد شويّة.',
  'Abonnement introuvable. Vérifie ton matricule et ton nom, ou demande à la réception.': 'ما لقيناش الاشتراك. ثبّت في الماتريكيل وفي إسمك، ولا إسأل في الاستقبال.',
  'Compte d’essai': 'حساب تجريبي',

  // contact
  Horaires: 'الأوقات', '& accès': 'والعنوان',
  'Grombalia, Nabeul.': 'قرمبالية، نابل.',
  'Carte TITAN CLUB GYM': 'خريطة TITAN CLUB GYM',
  Appeler: 'كلّمنا', 'Photos et avis': 'تصاور وآراء الناس',
  'Itinéraire jusqu’à la salle': 'ورّيني الطريق للصالة',
  'Suis-nous': 'تبّعنا', 'Suis la salle': 'تبّع الصالة',

  // installation sur le téléphone
  'Installer l’application': 'نزّل التطبيق', 'Installe l’app TITAN': 'نزّل تطبيق TITAN',
  'Un raccourci sur ton écran d’accueil : planning et programmes en un geste.': 'يولّي عندك في الشاشة متاع التليفون: البرنامج والتمارين بكليك واحد.',
  Touche: 'أنزل على', Partager: 'مشاركة', 'puis « Sur l’écran d’accueil ».': 'ومن بعد «Sur l’écran d’accueil».',
  Installer: 'نزّلو', 'Plus tard': 'من بعد', OK: 'باهي',

  // pied de page
  'Ta première séance commence par un message.': 'أوّل حصّة ليك تبدا بميساج.',
  'Écrire à la salle': 'أبعث ميساج للصالة',
  'Remonter en haut de la page': 'أطلع لفوق الصفحة',
  'Chargement du site': 'الموقع قاعد يتحلّ',

  // espace adhérent
  'ESPACE ADHÉRENT': 'فضاء المنخرطين', 'Retour au site': 'أرجع للموقع', 'Date de cette version du site': 'تاريخ النسخة هذي من الموقع',
  '← Le site': '→ الموقع', 'Se déconnecter': 'أخرج',
  'Accès réservé': 'للمنخرطين برك',
  'Entre ton matricule et ton nom pour ouvrir tes programmes d’entraînement.': 'أكتب الماتريكيل وإسمك باش تحلّ برامج التمرين متاعك.',
  'Matricule {n}': 'ماتريكيل {n}', Salut: 'عسلامة',
  ' · jusqu’au {d}': ' · حتى لـ {d}',
  'd’entraînement au total': 'تمرين في الجملة',
  'Ton profil': 'البروفيل متاعك',
  'Le personnage des aperçus et les programmes conseillés s’adaptent.': 'الشخصية إلّي توريك الحركات والبرامج إلّي ننصحوك بيهم يتبدّلو معاه.',
  Homme: 'راجل', Femme: 'مرا',
  'Les aperçus 3D ne peuvent pas s’afficher.': 'الحركات بالـ 3D ما تنجّمش تظهر.',
  'Ton navigateur a désactivé l’affichage 3D. Ferme-le complètement puis rouvre-le, ou ouvre le site dans un autre navigateur. Tes programmes et le chrono fonctionnent normalement.':
    'المتصفّح متاعك مسكّر الـ 3D. سكّرو للكل وعاود حلّو، ولا حلّ الموقع في متصفّح آخر. البرامج متاعك والكرونو يخدمو عادي.',
  'Tes programmes': 'البرامج متاعك', Niveau: 'المستوى', Tous: 'الكل',
  'Débutant': 'مبتدئ', 'Intermédiaire': 'متوسّط', 'Avancé': 'متقدّم', 'Tous niveaux': 'كل المستويات',
  'Conseillé pour toi': 'ننصحوك بيه',
  exercices: 'تمارين', 'séries': 'سيريات', min: 'دق',
  'Fait {n} fois · ': 'عملتو {n} مرّات · ', 'Voir les exercices': 'شوف التمارين',
  'Aucun programme pour ce choix. Essaie un autre objectif ou un autre niveau.': 'ما فمّا حتى برنامج بالإختيار هذا. جرّب هدف آخر ولا مستوى آخر.',
  'Dernières séances': 'آخر الحصص', Fermer: 'سكّر',
  'repos {n}s': 'راحة {n} ث', 'Démarrer la séance': 'إبدا الحصّة',

  // séance
  'Séance : {titre}': 'الحصّة: {titre}',
  'Terminé': 'كملت', 'En cours': 'خدّامة', 'Prêt': 'حاضر', 'En pause': 'واقفة',
  'Quitter la séance': 'أخرج من الحصّة', 'Séance terminée': 'الحصّة كملت',
  '{titre} · {n} séries. Enregistrée dans ton espace.': '{titre} · {n} سيريات. تسجّلت في الفضاء متاعك.',
  'Retour à mes programmes': 'أرجع للبرامج متاعي', Recommencer: 'عاود من الأوّل',
  '{n} exercices · environ {m} min': '{n} تمارين · تقريب {m} دقيقة',
  Repos: 'راحة', 'Exercice {i} / {n} · série {s} / {t}': 'التمرين {i} من {n} · السيري {s} من {t}',
  'Prêt ?': 'حاضر؟', 'Récupère': 'إرتاح شويّة',
  'On commence par : {nom}.': 'نبداو بـ: {nom}.', 'Ensuite : {x}': 'من بعد: {x}', '{nom}, série {n}': '{nom}، السيري {n}',
  'de repos': 'راحة', 'd’effort': 'خدمة', 'répétitions': 'مرّة',
  'Exercice précédent': 'التمرين إلّي قبلو', 'Exercice suivant': 'التمرين إلّي بعدو', 'Mettre en pause': 'وقّف', 'Démarrer': 'إبدا',
  'Appuie sur ▶ pour lancer le chrono.': 'أنزل على ▶ باش يبدا الكرونو.',
  'Série terminée ✓': 'كمّلت السيري ✓', Passer: 'تعدّى', 'Passer le repos': 'تعدّى الراحة', '+ 15 s': '+ 15 ث',

  // aperçus 3D
  '3D coupée': 'الـ 3D مسكّرة',
  'Aperçu simplifié : ton navigateur a coupé la 3D. Pour tourner autour du personnage et voir les erreurs fréquentes, active l’accélération graphique ou essaie un autre navigateur.':
    'حركة مبسّطة: المتصفّح متاعك مسكّر الـ 3D. باش تدوّر الشخصية وتشوف الغلطات المعروفة، حلّ الـ accélération graphique ولا جرّب متصفّح آخر.',
  'Ton navigateur a désactivé l’affichage 3D. Ferme-le complètement puis rouvre-le, ou essaie un autre navigateur.':
    'المتصفّح متاعك مسكّر الـ 3D. سكّرو للكل وعاود حلّو، ولا جرّب متصفّح آخر.',
  'Aperçu : {label}': 'الحركة: {label}', 'Aperçu de l’exercice': 'حركة التمرين', 'Aperçu': 'الحركة',
  'Agrandir l’aperçu': 'كبّر الحركة',
  '⇆ Glisse pour tourner autour': '⇆ حرّك بصبعك باش تدوّر الشخصية',
  '✕ À éviter': '✕ ما تعملهاش', '✓ Bon geste': '✓ الحركة الصحيحة',
  'En vert, les muscles qui travaillent': 'بالأخضر، العضلات إلّي تخدم',
  'Angle de vue': 'منين تشوف', 'Conseillée': 'أحسن زاوية', Face: 'من القدّام', 'Trois-quarts': 'نصف جنب', Profil: 'من الجنب', Dos: 'من التالي',
  Vitesse: 'السرعة',
  'Erreurs fréquentes': 'غلطات معروفة', Comparer: 'قارن',
  '✕ L’erreur': '✕ الغلطة', '✓ Le bon geste': '✓ الحركة الصحيحة',
};

export default tn;
