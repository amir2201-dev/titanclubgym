// Copie dans public/ttf les mouvements 3D utilisés par les programmes, depuis une copie locale de
// https://github.com/cihataykas/talktofit-3d-exercises (licence MIT), et écrit lib/apercus.json.
// Usage : node scripts/apercus.mjs <dossier du dépôt talktofit-3d-exercises>
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src || !fs.existsSync(path.join(src, 'data/catalog.json'))) { console.error('Usage : node scripts/apercus.mjs <dossier talktofit-3d-exercises>'); process.exit(1); }
const racine = path.resolve(import.meta.dirname, '..');
const data = path.join(src, 'data'), dest = path.join(racine, 'public/ttf');
const ids = [...new Set([...fs.readFileSync(path.join(racine, 'lib/server/programmes.js'), 'utf8').matchAll(/anim: '([^']+)'/g)].map((m) => m[1]))].sort();
const catalogue = new Map(JSON.parse(fs.readFileSync(path.join(data, 'catalog.json'), 'utf8')).map((e) => [e.id, e]));

const entete = (fichier) => {
  const b = fs.readFileSync(fichier);
  return JSON.parse(b.subarray(8, b.readUInt32LE(4)).toString('utf8'));
};
fs.rmSync(dest, { recursive: true, force: true });
for (const d of ['clips', 'rigs', 'equipment', 'skins']) fs.mkdirSync(path.join(dest, d), { recursive: true });
const copier = (dossier, nom) => fs.copyFileSync(path.join(data, dossier, nom), path.join(dest, dossier, nom));

const apercus = {}, rigs = new Set(), materiel = new Set();
for (const id of ids) {
  const e = catalogue.get(id);
  if (!e) { console.error(`Mouvement inconnu du catalogue : ${id}`); process.exit(1); }
  let vue = 0;
  for (const sexe of ['male', 'female']) {
    const nom = `${id}-${sexe}.bin`;
    const h = entete(path.join(data, 'clips', nom));
    copier('clips', nom);
    rigs.add(h.rig);
    for (const m of [h.prop, h.stationary, ...(h.pieces ?? []).map((p) => p[0]), ...(h.rigid ?? [])]) if (m) materiel.add(m);
    if (sexe === 'male') vue = Math.round(Math.atan2(h.camera.from[0], h.camera.from[2]) * 100) / 100;
  }
  apercus[id] = { images: e.frames, ips: e.fps, vue, muscles: e.muscles.map((m) => [m.name, m.share]), erreurs: e.mistakes.map((m) => [m.id, m.region, m.label]) };
}
for (const r of rigs) for (const x of ['json', 'bin']) copier('rigs', `${r}.${x}`);
for (const m of materiel) for (const x of ['json', 'bin']) copier('equipment', `${m}.${x}`);
for (const s of ['male.jpg', 'female.jpg']) copier('skins', s);
fs.copyFileSync(path.join(src, 'LICENSE'), path.join(dest, 'LICENSE.txt'));
copier('equipment', 'gym3d-LICENSE.txt');
fs.writeFileSync(path.join(racine, 'lib/apercus.json'), JSON.stringify(apercus, null, 1) + '\n');

const poids = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, f) => s + (f.isDirectory() ? poids(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).size), 0);
console.log(`${ids.length} mouvements, ${rigs.size} corps, ${materiel.size} équipements, ${(poids(dest) / 1e6).toFixed(1)} Mo dans public/ttf`);
