import { CONFIG, HORAIRES, JOURS, KIDS, ORDRE, PLANNING, PROGRAMMES, TARIFS } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

// llms.txt : un résumé du site en texte simple, pour les assistants IA.
// Il est fabriqué à partir de lib/data.js, donc il suit les prix et le planning.
export function GET() {
  const horaires = ORDRE.map((d) => `- ${JOURS[d]} : ${HORAIRES[d][0]}h – ${HORAIRES[d][1]}h`).join('\n');
  const planning = ORDRE.filter((d) => d >= 1 && d <= 5)
    .map((d) => `- ${JOURS[d]} : ${PLANNING[d].map((c) => `${c[0]} ${c[1]}${c[2] ? ` (${c[2]})` : ''}`).join(', ')}`)
    .join('\n');
  const kids = KIDS.map((k) => `- ${k.jour} : ${k.cours.map(([h, n]) => `${h} ${n}`).join(', ')}`).join('\n');
  const tarifs = TARIFS.map((t) => `- ${t.nom} : ${t.prix} ${t.unite} (${t.detail})`).join('\n');
  const progs = PROGRAMMES.map((p) => `- ${p.nom} : ${p.prix} DT${p.detail ? ` (${p.detail})` : ''}`).join('\n');

  const txt = `# TITAN CLUB GYM

> Salle de sport à Grombalia (gouvernorat de Nabeul, Tunisie) : musculation, cardio, spinning, boxe, pilates, cours collectifs et activités pour les enfants. Devise : « Stronger than yesterday ».

Site en trois langues, à choisir avec les drapeaux en haut de page : français, anglais et tunisien (derja). Les prix sont en dinars tunisiens (DT). Le spinning se réserve en ligne ; les inscriptions et le coaching privé se demandent sur WhatsApp.

## Contact

- Téléphone et WhatsApp : +216 ${CONFIG.tel}
- Ville : Grombalia, Nabeul, Tunisie
- Coordonnées GPS : ${CONFIG.gps}
- Google Maps : ${CONFIG.maps}
- Instagram : ${CONFIG.instagram}
- Facebook : ${CONFIG.facebook}

## Horaires d'ouverture

${horaires}

## Cours collectifs (adultes)

${planning}

## Activités kids (week-end, 50 DT / mois)

${kids}

## Tarifs, accès libre à la salle

${tarifs}

## Programmes spécifiques (1 mois)

${progs}

Assurance : 10 DT, à payer une seule fois à la première inscription. Séance à l'unité : se renseigner à la réception.

## Pages

- [Accueil](${SITE_URL}/) : planning, visite de la salle, tarifs, kids, coach privé, horaires et accès
- [Réserver le spinning](${CONFIG.spinningForm}) : formulaire de réservation

## Privé

- L'espace adhérent (${SITE_URL}/espace) est réservé aux membres et n'est pas public.
`;
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
