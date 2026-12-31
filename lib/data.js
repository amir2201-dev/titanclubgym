// ----- Réglages de la salle : tout se modifie ici -----
export const CONFIG = {
  whatsapp: '21629773319',
  tel: '29 77 33 19',
  spinningForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSfFBP5KW71EnziS9JIWFlUAQFmVsYnzz7ZVVDfyKSwRD2HbpA/viewform',
  maps: 'https://maps.app.goo.gl/xoarEe2xJrzr2vb38',
  gps: '36.5889937,10.5073487',
  instagram: 'https://www.instagram.com/titan.club.gym/',
  facebook: 'https://www.facebook.com/profile.php?id=100031770866400',
};

export const wa = (msg = '') =>
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('Bonjour TITAN CLUB GYM, ' + msg)}`;

// 0 = dimanche ... 6 = samedi
export const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
export const ORDRE = [1, 2, 3, 4, 5, 6, 0];

// [heure, cours, coach, réservable]
export const PLANNING = {
  1: [['17:30', 'HIIT', 'Nidhal'], ['18:30', 'Spinning', 'Maryem', true], ['18:30', 'CAF', 'Dorra'], ['19:30', '100% Abdos', 'Amine']],
  2: [['18:00', 'Body Combat', 'Nidhal'], ['19:00', '100% Abdos', 'Nidhal'], ['19:30', 'Pilates', 'Wiem']],
  3: [['17:30', 'Tabata', 'Firas'], ['18:00', '100% Abdos', 'Firas'], ['18:30', 'Aerobic', 'Dorra'], ['18:30', 'Spinning', 'Maryem', true], ['19:30', 'Boxe adultes', 'Salah']],
  4: [['17:30', 'Cardio Mix', 'Amine'], ['18:00', 'Body Combat', 'Nidhal'], ['19:30', 'Pilates', 'Wiem']],
  5: [['17:30', 'HIIT', 'Nidhal'], ['18:30', 'Spinning', 'Maryem', true], ['18:30', 'CAF', 'Dorra'], ['19:30', 'Boxe adultes', 'Salah']],
  6: [['13:30', 'Gymnastique kids', ''], ['15:00', 'Taekwondo', ''], ['16:00', 'Boxe kids', '']],
  0: [['11:00', 'Gymnastique kids', ''], ['15:00', 'Taekwondo', ''], ['16:00', 'Boxe kids', '']],
};

export const HORAIRES = { 1: [7, 22], 2: [7, 22], 3: [7, 22], 4: [7, 22], 5: [7, 22], 6: [8, 20], 0: [10, 17] };

export const AFFICHES = {
  1: 'lundi', 2: 'mardi', 3: 'mercredi', 4: 'jeudi', 5: 'vendredi', 6: 'samedi', 0: 'dimanche',
};

export const COACHS = [
  { nom: 'Amine', img: '/img/coach-amine.webp', role: 'Coaching privé' },
  { nom: 'Firas', img: '/img/coach-firas.webp', role: 'Coaching privé' },
  { nom: 'Nidhal', img: '/img/coach-nidhal.webp', role: 'Coaching privé' },
  { nom: 'Salah', img: '/img/coach-salah.webp', role: 'Boxe' },
];

export const DISCIPLINES = ['Musculation', 'Spinning', 'Boxe', 'Pilates', 'HIIT', 'Body Combat', 'Tabata', 'CAF', 'Cardio Mix', 'Aerobic', 'Taekwondo', 'Gymnastique kids'];

// [zone, numéro de la photo panoramique]
export const PANOS = [
  ['Extérieur', 1], ['Entrée', 2], ['Jardin', 3], ['Jardin', 4], ['Jardin', 5], ['Accueil', 6], ['Accueil', 7], ['Accueil', 8],
  ['Musculation', 9], ['Musculation', 10], ['Musculation', 11], ['Cardio', 12], ['Spinning', 13], ['Salle des cours', 14], ['Boxe', 15],
];

export const VISITE = [
  ['Entrée', [1, 2, 3]], ['Accueil', [4, 5]], ['Musculation', [6, 7, 8, 9, 10]], ['Cardio', [11, 12]],
  ['Spinning', [13, 14]], ['Salle des cours', [15, 16]], ['Boxe', [17]],
];

export const TARIFS = [
  { nom: '½ mois', prix: 50, unite: 'DT', detail: "15 jours d'accès libre" },
  { nom: '1 mois', prix: 90, unite: 'DT', detail: 'Accès libre, boxe adultes incluse' },
  { nom: 'Pack famille', prix: 82, unite: 'DT / pers.', detail: '1 mois accès libre, à partir de 2 personnes de la même famille', badge: '-10%', best: true },
  { nom: '3 mois', prix: 230, unite: 'DT', detail: 'Accès libre', parMois: '≈ 77 DT / mois' },
  { nom: '6 mois', prix: 440, unite: 'DT', detail: 'Accès libre', parMois: '≈ 73 DT / mois' },
  { nom: '12 mois', prix: 810, unite: 'DT', detail: 'Accès libre, le meilleur prix', parMois: '67,5 DT / mois' },
];

export const PROGRAMMES = [
  { nom: '100% femmes', prix: 50 },
  { nom: 'Gym bac sport', prix: 60 },
  { nom: 'Kids', prix: 50, detail: 'Gymnastique, taekwondo ou boxe kids' },
  { nom: "Club d'enfants", prix: 90 },
];

export const KIDS = [
  { jour: 'Samedi', cours: [['13:30', 'Gymnastique kids'], ['15:00', 'Taekwondo'], ['16:00', 'Boxe kids']] },
  { jour: 'Dimanche', cours: [['11:00', 'Gymnastique kids'], ['15:00', 'Taekwondo'], ['16:00', 'Boxe kids']] },
];

export const pad = (n) => String(n).padStart(2, '0');
