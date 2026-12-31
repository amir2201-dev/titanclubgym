'use client';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useInView } from 'motion/react';
import catalogue from '@/lib/apercus.json';
import { useT } from '@/lib/i18n';
import { ERREURS_TN, MUSCLES_TN } from '@/lib/apercus-tn';
import { ERREURS, MUSCLES } from '@/lib/apercus-fr';

// durée d'une boucle du mouvement, en secondes
const duree = (anim) => { const a = catalogue[anim]; return a ? a.images / a.ips : 3; };

// Profil choisi par l'adhérent : 'H' (homme) ou 'F' (femme). Il décide du personnage affiché.
export const ProfilContext = createContext('H');
// Vrai quand une fenêtre (fiche programme, séance) recouvre la zone : ses aperçus cessent de bouger.
export const GelContext = createContext(false);

// ----- moteur 3D (three.js) -----
// etat : 'attente' pendant le chargement, '3d' quand la scène est prête,
// 'images' si le navigateur a coupé la 3D (WebGL) : les aperçus jouent alors des images enregistrées du même mouvement
// (pas de rotation ni d'erreurs fréquentes), 'absent' seulement si même ces images ne peuvent pas être lues.
let scene = null, etat = 'attente', lance = false;
const abonnes = new Set();
const dire = (e) => { etat = e; abonnes.forEach((f) => f()); };
function lancer3d() {
  if (lance || typeof window === 'undefined') return;
  lance = true;
  import('@/lib/scene3d')
    .then((mod) => mod.chargerScene())
    .then((s) => { scene = s; s.perdue(secours); dire('3d'); })
    .catch(secours);
}
function secours() {
  import('@/lib/scene2d')
    .then((mod) => { scene = mod.chargerImages(); dire('images'); })
    .catch(() => dire('absent'));
}
// Moteur 3D du site lui-même (sans WebGL), pour le grand aperçu quand le navigateur a coupé la 3D.
// Il n'est téléchargé que lorsqu'on ouvre un grand aperçu dans ce cas.
let logiciel = null, etatLogiciel = 'non';
const abonnesL = new Set();
function useLogiciel(voulu) {
  useEffect(() => {
    if (!voulu || etatLogiciel !== 'non') return;
    etatLogiciel = 'charge';
    import('@/lib/scene3d')
      .then((mod) => mod.chargerScene(true))
      .then((s) => { logiciel = s; etatLogiciel = 'pret'; }, () => { etatLogiciel = 'echec'; })
      .then(() => abonnesL.forEach((f) => f()));
  }, [voulu]);
  const e = useSyncExternalStore((f) => { abonnesL.add(f); return () => abonnesL.delete(f); }, () => etatLogiciel, () => 'non');
  return voulu && e === 'pret' ? logiciel : null;
}

export function useEtat3d() {
  useEffect(() => { lancer3d(); }, []);
  return useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => etat, () => 'attente');
}

// Un seul chef d'orchestre pour tous les aperçus visibles : une boucle d'animation pour toute la page.
// Le grand aperçu est redessiné à chaque image de l'écran. Les vignettes se partagent un petit budget de temps :
// chacune est redessinée au plus 30 fois par seconde (la cadence des mouvements), à tour de rôle,
// et on s'arrête dès que le budget de l'image est dépensé. La page reste ainsi fluide quel que soit leur nombre.
const actifs = new Set();
const BUDGET = 6, PAS = 30; // millisecondes
let boucle = 0, dernier = 0, tourniquet = 0;
function battre(now) {
  const dt = Math.min(now - dernier, 100) / 1000;
  dernier = now;
  const vignettes = [];
  let seul = false; // grand aperçu ouvert : lui seul est animé, les vignettes derrière attendent
  for (const f of actifs) { if (f.prioritaire) { seul = true; f.avancer(dt, true); } else vignettes.push(f); }
  if (!seul && vignettes.length) {
    for (const f of vignettes) f.avancer(dt, false);
    const debut = performance.now();
    let n = 0;
    while (n < vignettes.length && performance.now() - debut < BUDGET) {
      const f = vignettes[(tourniquet + n) % vignettes.length];
      if (now - f.vu >= PAS) { f.avancer(0, true); f.vu = now; }
      n += 1;
    }
    tourniquet = (tourniquet + n) % vignettes.length;
  }
  boucle = actifs.size ? requestAnimationFrame(battre) : 0;
}
function inscrire(f) {
  actifs.add(f);
  if (!boucle) { dernier = performance.now(); boucle = requestAnimationFrame(battre); }
  return () => { actifs.delete(f); };
}

// Affiche le mouvement en continu dans le canevas « toile ». « commande » (objet modifiable) donne la vitesse et l'angle de vue.
function useDessin(toile, { anim, sexe, actif, calme, commande, prioritaire = false, montre = true, moteur = null }) {
  const e3d = useEtat3d();
  const temps = useRef(0);
  const [pret, setPret] = useState(null); // « mouvement-profil » dont les fichiers 3D sont arrivés
  useEffect(() => { temps.current = 0; }, [anim]);
  useEffect(() => {
    const c = toile.current;
    if (!c || (e3d !== '3d' && e3d !== 'images') || !montre) return; // les fichiers 3D ne sont demandés que lorsque l'aperçu arrive à l'écran
    const cote = Math.min(820, Math.max(120, Math.round(c.clientWidth * Math.min(window.devicePixelRatio || 1, 2))));
    if (c.width !== cote) { c.width = cote; c.height = cote; }
    const ctx = c.getContext('2d');
    const sc = moteur || scene; // « moteur » : le moteur logiciel du grand aperçu, s'il est prêt
    const tracer = () => sc.rendre(ctx, cote, anim, calme ? 0.25 : temps.current / duree(anim), sexe, { lacet: commande?.angle ?? null, erreur: commande?.erreur ?? null, faux: commande?.faux ?? false });
    let vivant = true;
    if (!tracer()) sc.preparer(anim, sexe).then(() => { if (vivant) { tracer(); setPret(`${anim}-${sexe}`); } }, () => {});
    else setPret(`${anim}-${sexe}`);
    if (commande) commande.retracer = tracer;
    if (calme || !actif) return () => { vivant = false; };
    const quitter = inscrire({ prioritaire, vu: 0, avancer: (dt, dessine) => { temps.current += dt * (commande?.vitesse ?? 1); if (dessine) tracer(); } });
    return () => { vivant = false; quitter(); };
  }, [toile, anim, sexe, actif, calme, commande, prioritaire, montre, e3d, moteur]);
  return (e3d === '3d' || e3d === 'images') && pret !== `${anim}-${sexe}` ? 'charge' : e3d === 'images' ? '3d' : e3d;
}

// contenu d'un aperçu selon l'état de la 3D
function Vue({ toile, e3d, grand = false }) {
  const { t } = useT();
  if (e3d === '3d' || e3d === 'charge') return <><canvas ref={toile} aria-hidden />{e3d === 'charge' && <i className="fig-attente" aria-hidden />}</>;
  if (e3d === 'attente') return <i className="fig-attente" aria-hidden />;
  return (
    <span className="fig-absent">
      <b>{t('3D coupée')}</b>
      {grand && <small>{t('Ton navigateur a désactivé l’affichage 3D. Ferme-le complètement puis rouvre-le, ou essaie un autre navigateur.')}</small>}
    </span>
  );
}

// Aperçu animé d'un exercice : le personnage 3D répète le mouvement en boucle, avec son matériel.
// loupe : un clic ouvre le grand aperçu (vitesse au choix, rotation).
export default function Figure({ anim, className = '', pause = false, label, loupe = false }) {
  const sexe = useContext(ProfilContext);
  const { t } = useT();
  const box = useRef(null);
  const toile = useRef(null);
  const gel = useContext(GelContext);
  const visible = useInView(box, { margin: '60px' });
  // Le mouvement est ici le contenu lui-même (il montre l'exercice) : il joue même si l'appareil
  // demande moins d'animations. Ce réglage reste respecté pour les effets décoratifs du site.
  const calme = false;
  const [ouverte, setOuverte] = useState(false);

  const e3d = useDessin(toile, { anim, sexe, actif: visible && !pause && !ouverte && !gel, calme, montre: visible });

  const Balise = loupe ? 'button' : 'span';
  return (
    <Balise
      ref={box}
      className={`fig ${className}${loupe ? ' fig-loupe' : ''}`}
      {...(loupe
        ? { type: 'button', onClick: () => setOuverte(true), 'aria-label': `${t('Agrandir l’aperçu')}${label ? ` : ${label}` : ''}` }
        : { role: 'img', 'aria-label': label ? t('Aperçu : {label}', { label }) : t('Aperçu de l’exercice') })}
    >
      <Vue toile={toile} e3d={e3d} />
      {loupe && e3d === '3d' && <i className="fig-plus" aria-hidden>⤢</i>}
      {ouverte && <Loupe anim={anim} label={label} sexe={sexe} onClose={() => setOuverte(false)} />}
    </Balise>
  );
}

const VITESSES = [['0,5×', 0.5], ['1×', 1], ['1,5×', 1.5]];
const VUES = [['Face', 0], ['Trois-quarts', 0.75], ['Profil', Math.PI / 2], ['Dos', Math.PI]];

// Grand aperçu : vitesse au choix, et on tourne autour du personnage en glissant (souris ou doigt).
function Loupe({ anim, label, sexe, onClose }) {
  // Le mouvement est ici le contenu lui-même (il montre l'exercice) : il joue même si l'appareil
  // demande moins d'animations. Ce réglage reste respecté pour les effets décoratifs du site.
  const calme = false;
  const { t, lang } = useT();
  // le catalogue est en anglais : traduit en français et en tunisien
  const muscle = (n) => (lang === 'en' ? n : (lang === 'tn' ? MUSCLES_TN[n] : MUSCLES[n]) ?? n);
  const faute = (n) => (lang === 'en' ? n : (lang === 'tn' ? ERREURS_TN[n] : ERREURS[n]) ?? n);
  const fiche = catalogue[anim];
  const [vitesse, setVitesse] = useState(0.5);
  const [angle, setAngle] = useState(null); // null : la vue conseillée pour ce mouvement
  const [erreur, setErreur] = useState(null); // erreur fréquente montrée : [id, zone du corps, libellé]
  const [faux, setFaux] = useState(true); // on montre l'erreur (true) ou le bon geste au même endroit
  const commande = useRef({ vitesse: 0.5, angle: null, erreur: null, faux: false, retracer: null }).current;
  commande.vitesse = vitesse;
  commande.angle = angle;
  commande.erreur = erreur ? { id: erreur[0], region: erreur[1] } : null;
  commande.faux = Boolean(erreur) && faux;
  const brut = useEtat3d();
  const moteur = useLogiciel(brut === 'images');
  const conseillee = () => (moteur || scene)?.vue(anim, sexe, commande.erreur) ?? fiche?.vue ?? 0.7;
  const tourner = (d) => setAngle((a) => (a ?? conseillee()) + d);
  const choisir = (e) => { setErreur(e); setFaux(true); setAngle(null); };
  const toile = useRef(null);
  const prise = useRef(null);

  const e3d = useDessin(toile, { anim, sexe, actif: true, calme, commande, prioritaire: true, moteur });
  useEffect(() => { commande.retracer?.(); }, [angle, erreur, faux, commande]); // image fixe (animations réduites) : on la retrace quand l'angle change

  useEffect(() => {
    // tant que la loupe est ouverte, le clavier ne pilote pas la séance derrière ; les flèches font tourner
    const key = (e) => {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') tourner(-0.2);
      if (e.key === 'ArrowRight') tourner(0.2);
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  const glisser = {
    onPointerDown: (e) => { prise.current = { x: e.clientX, a: angle ?? conseillee() }; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e) => { if (prise.current) setAngle(prise.current.a - (e.clientX - prise.current.x) * 0.012); },
    onPointerUp: () => { prise.current = null; },
    onPointerCancel: () => { prise.current = null; },
  };
  const meme = (a) => angle !== null && Math.abs((((angle - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) < 0.03;
  const pret = e3d === '3d' || e3d === 'charge';
  const simple = brut === 'images' && !moteur; // images enregistrées (le temps que le moteur du site arrive) : ni rotation ni erreurs

  return createPortal(
    <div className="loupe" data-lenis-prevent role="dialog" aria-modal="true" aria-label={label ? t('Aperçu : {label}', { label }) : t('Aperçu')} onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      <div className="loupe-in">
        <button className="sheet-x" onClick={onClose} aria-label={t('Fermer')}>✕</button>
        {label && <h3>{label}</h3>}
        <div className={`loupe-vue${pret && !simple ? '' : ' fixe'}`} {...(pret && !simple ? glisser : {})}>
          <span className="fig fig-grand"><Vue toile={toile} e3d={e3d} grand /></span>
          {pret && !simple && <span className="loupe-aide">{t('⇆ Glisse pour tourner autour')}</span>}
          {pret && erreur && <span className={`loupe-etat${faux ? ' faux' : ''}`}>{t(faux ? '✕ À éviter' : '✓ Bon geste')}</span>}
        </div>
        {pret && fiche?.muscles.length > 0 && (
          <p className="loupe-muscles">
            <b>{t('En vert, les muscles qui travaillent')}</b>
            {fiche.muscles.map(([nom, part]) => <span key={nom} style={{ opacity: 0.55 + 0.45 * part }}>{muscle(nom)}</span>)}
          </p>
        )}
        {pret && (
          <div className="loupe-cmd">
            {!simple && (
            <div className="chips" role="group" aria-label={t('Angle de vue')}>
              <button className={angle === null ? 'on' : ''} onClick={() => setAngle(null)}>{t('Conseillée')}</button>
              {VUES.map(([nom, a]) => (
                <button key={nom} className={meme(a) ? 'on' : ''} onClick={() => setAngle(a)}>{t(nom)}</button>
              ))}
            </div>
            )}
            <div className="chips" role="group" aria-label={t('Vitesse')} dir="ltr">
              {VITESSES.map(([nom, v]) => (
                <button key={nom} className={vitesse === v ? 'on' : ''} aria-pressed={vitesse === v} onClick={() => setVitesse(v)}>{t(nom)}</button>
              ))}
            </div>
          </div>
        )}
        {pret && simple && <p className="loupe-note">{t('Aperçu simplifié : ton navigateur a coupé la 3D. Pour tourner autour du personnage et voir les erreurs fréquentes, active l’accélération graphique ou essaie un autre navigateur.')}</p>}
        {pret && !simple && fiche?.erreurs.length > 0 && (
          <div className="loupe-erreurs">
            <b>{t('Erreurs fréquentes')}</b>
            <div className="chips" role="group" aria-label={t('Erreurs fréquentes')}>
              {fiche.erreurs.map((e) => (
                <button key={e[0]} className={erreur?.[0] === e[0] ? 'on' : ''} aria-pressed={erreur?.[0] === e[0]} onClick={() => choisir(erreur?.[0] === e[0] ? null : e)}>{faute(e[2])}</button>
              ))}
            </div>
            {erreur && (
              <div className="chips loupe-compare" role="group" aria-label={t('Comparer')}>
                <button className={faux ? 'on faux' : ''} aria-pressed={faux} onClick={() => setFaux(true)}>{t('✕ L’erreur')}</button>
                <button className={!faux ? 'on' : ''} aria-pressed={!faux} onClick={() => setFaux(false)}>{t('✓ Le bon geste')}</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
