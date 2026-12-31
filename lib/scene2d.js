// Aperçus de secours, sans 3D : chaque mouvement est une planche d'images enregistrées (public/apercus),
// lue image par image. Même interface que lib/scene3d.js, pour que les aperçus marchent dans tout navigateur.
// Les planches sont fabriquées par : npm run apercus-images.
import planches from './apercus-images.json';

export function chargerImages() {
  const { cote: T, colonnes, images } = planches;
  const fiches = new Map();

  function fiche(id, sexe) {
    const cle = `${id}-${sexe}`;
    let f = fiches.get(cle);
    if (!f) {
      f = { img: null };
      f.promesse = new Promise((ok, non) => {
        if (!images[id]) { non(new Error(`pas d'images pour ${id}`)); return; }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => { f.img = img; ok(); };
        img.onerror = () => non(new Error(`image absente : ${cle}`));
        img.src = `/apercus/${cle}.webp`;
      });
      f.promesse.catch(() => {});
      fiches.set(cle, f);
    }
    return f;
  }

  // p : avancement de 0 à 1. Rend false tant que la planche n'est pas arrivée.
  function rendre(ctx, cote, id, p, sexe) {
    const f = fiche(id, sexe);
    if (!f.img) return false;
    const n = images[id];
    const k = Math.min(n - 1, Math.floor((((p % 1) + 1) % 1) * n));
    ctx.clearRect(0, 0, cote, cote);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(f.img, (k % colonnes) * T, Math.floor(k / colonnes) * T, T, T, 0, 0, cote, cote);
    return true;
  }

  return { rendre, preparer: (id, sexe) => fiche(id, sexe).promesse, vue: () => 0, perdue() {} };
}
