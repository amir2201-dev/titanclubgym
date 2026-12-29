// Fabrique les aperçus d'exercices : pour chaque mouvement et chaque profil (homme, femme),
// la scène 3D est dessinée image par image dans un navigateur, puis enregistrée en planches d'images.
// Le site n'a ensuite besoin d'aucune 3D : il fait défiler ces images. À relancer après avoir modifié
// lib/figure.mjs ou lib/scene3d.js :   npm run apercus
//
// Fichiers produits : public/apercus/<mouvement>-<H|F>-<s|m>.webp      (vignettes et lecteur, vue de trois quarts)
//                     public/apercus/<mouvement>-<H|F>-l-<q|p>.webp  (grand aperçu : trois quarts, profil, face)
//                     lib/apercus.json                                  (nombre d'images et durée de chaque mouvement)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sortie = path.join(racine, 'public', 'apercus');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const seulement = process.argv[2] ? process.argv[2].split(',') : null;
const VUES = { q: 0.56, p: 0 };
const M = 240, L = 360; // taille d'une image : lecteur, grand aperçu (les vignettes sont la moitié de M)

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const serveur = http.createServer((req, res) => {
  const f = path.join(racine, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(racine) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0);
const port = serveur.address().port;

const nav = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await nav.newPage();
page.on('pageerror', (e) => console.error('erreur page :', e.message));
await page.goto(`http://localhost:${port}/scripts/apercus.html`);
await page.waitForFunction(() => window.pret === true, { timeout: 60000 });

const borne = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
const colonnes = (n) => Math.ceil(Math.sqrt(n * 1.25));
const png = (url) => Buffer.from(url.split(',')[1], 'base64');
const webp = (buf, fichier, cote) => {
  let img = sharp(buf);
  if (cote) img = img.resize({ width: cote, kernel: 'lanczos3' });
  return img.webp({ quality: 72, alphaQuality: 80, effort: 6 }).toFile(path.join(sortie, fichier));
};

fs.mkdirSync(sortie, { recursive: true });
const fiche = fs.existsSync(path.join(racine, 'lib', 'apercus.json')) ? JSON.parse(fs.readFileSync(path.join(racine, 'lib', 'apercus.json'), 'utf8')) : {};
const liste = (await page.evaluate(() => window.liste())).filter((a) => !seulement || seulement.includes(a.nom));
let octets = 0;
const debut = Date.now();
for (const { nom, t, mode } of liste) {
  // aller-retour : seule la moitié du mouvement est dessinée ; boucle : le tour complet
  const n = mode === 'ar' ? borne((t / 2) * 12, 8, 18) : borne(t * 14, 10, 18);
  const nl = mode === 'ar' ? borne((t / 2) * 16, 10, 22) : borne(t * 18, 12, 22);
  const cols = colonnes(n), colsl = colonnes(nl);
  fiche[nom] = { t, mode, n, cols, nl, colsl };
  for (const sexe of ['H', 'F']) {
    const m = png(await page.evaluate((...a) => window.planche(...a), nom, sexe, n, cols, M, mode, VUES.q));
    octets += (await webp(m, `${nom}-${sexe}-m.webp`)).size;
    octets += (await webp(m, `${nom}-${sexe}-s.webp`, (cols * M) / 2)).size;
    for (const [vue, angle] of Object.entries(VUES)) {
      const l = png(await page.evaluate((...a) => window.planche(...a), nom, sexe, nl, colsl, L, mode, angle));
      octets += (await webp(l, `${nom}-${sexe}-l-${vue}.webp`)).size;
    }
  }
  console.log(`${nom.padEnd(14)} ${mode.padEnd(6)} ${n} images (grand : ${nl})`);
}
fs.writeFileSync(path.join(racine, 'lib', 'apercus.json'), JSON.stringify(fiche, null, 1) + '\n');
console.log(`\n${liste.length} mouvements, ${(octets / 1e6).toFixed(1)} Mo, ${Math.round((Date.now() - debut) / 1000)} s`);
await nav.close();
serveur.close();
