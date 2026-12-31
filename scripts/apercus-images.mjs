// Fabrique les images de secours des aperçus : pour chaque mouvement et chaque profil (H, F),
// une planche d'images du mouvement, lue par lib/scene2d.js quand le navigateur du visiteur a coupé la 3D.
// Usage : le site doit tourner (npm run start), puis : npm run apercus-images -- http://localhost:3000
// Il faut Chrome sur le PC (chemin dans CHROME si différent).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import puppeteer from 'puppeteer-core';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = process.argv[2] || 'http://localhost:3000';
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const catalogue = JSON.parse(fs.readFileSync(path.join(racine, 'lib/apercus.json'), 'utf8'));
const COTE = 360, COLONNES = 6;
const sortie = path.join(racine, 'public/apercus');
fs.mkdirSync(sortie, { recursive: true });

// le moteur 3D du site, rassemblé en un seul script à injecter dans la page
const paquet = await build({
  entryPoints: [path.join(racine, 'lib/scene3d.js')], bundle: true, format: 'iife', globalName: 'Titan3d', write: false, logLevel: 'silent',
});

const nav = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await nav.newPage();
page.on('pageerror', (e) => console.log('erreur page :', e.message));
await page.goto(`${site}/robots.txt`);
await page.addScriptTag({ content: paquet.outputFiles[0].text });
await page.evaluate(async () => { window.scene3d = await window.Titan3d.chargerScene(); });

const planches = {};
let octets = 0;
for (const [id, fiche] of Object.entries(catalogue)) {
  const n = Math.max(12, Math.min(30, Math.round((fiche.images / fiche.ips) * 10)));
  planches[id] = n;
  for (const sexe of ['H', 'F']) {
    const url = await page.evaluate(async (id, sexe, n, COTE, COLONNES) => {
      const s = window.scene3d;
      await s.preparer(id, sexe);
      const une = document.createElement('canvas'); une.width = une.height = COTE;
      const ctx = une.getContext('2d');
      const planche = document.createElement('canvas');
      planche.width = COLONNES * COTE; planche.height = Math.ceil(n / COLONNES) * COTE;
      const pctx = planche.getContext('2d');
      for (let k = 0; k < n; k++) {
        if (!s.rendre(ctx, COTE, id, k / n, sexe)) throw new Error(`pas prêt : ${id}`);
        pctx.drawImage(une, (k % COLONNES) * COTE, Math.floor(k / COLONNES) * COTE);
      }
      return planche.toDataURL('image/webp', 0.8);
    }, id, sexe, n, COTE, COLONNES);
    const donnees = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(sortie, `${id}-${sexe}.webp`), donnees);
    octets += donnees.length;
  }
  process.stdout.write('.');
}
await nav.close();
fs.writeFileSync(path.join(racine, 'lib/apercus-images.json'), JSON.stringify({ cote: COTE, colonnes: COLONNES, images: planches }) + '\n');
console.log(`\n${Object.keys(planches).length} mouvements × 2 profils, ${(octets / 1e6).toFixed(1)} Mo dans public/apercus`);
