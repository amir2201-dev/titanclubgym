// Moteur de rendu 3D « logiciel » : il dessine la scène three.js pixel par pixel avec le processeur,
// sans WebGL. Il sert quand le navigateur du visiteur a coupé l'affichage 3D : le grand aperçu reste
// une vraie 3D (on tourne autour, on voit les erreurs), seulement calculée par le site lui-même.
// Il ne sait dessiner que ce dont les aperçus ont besoin : maillages opaques éclairés (couleur unie ou peau
// avec image et muscles colorés) et la tache d'ombre transparente au sol.
// Même usage que le moteur de three.js : setSize(l, h) puis render(scene, camera) ; l'image est dans « canvas ».

export function creerRenduLogiciel(T, canvas, teinte) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, image = null, pix = null, zbuf = null;

  // couleurs : les calculs de lumière se font en valeurs linéaires, l'écran attend du sRGB
  const VERS_LIN = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; VERS_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
  const N = 2048;
  const VERS_ECRAN = new Uint8Array(N + 1);
  for (let i = 0; i <= N; i++) { const c = i / N; VERS_ECRAN[i] = Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)); }

  // images des matières, lues une fois en pixels
  const images = new WeakMap();
  function pixels(tex) {
    let p = images.get(tex);
    if (!p) {
      const src = tex.image;
      const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(src, 0, 0);
      p = { w, h, d: x.getImageData(0, 0, w, h).data };
      images.set(tex, p);
    }
    return p;
  }

  // tableaux de travail, agrandis au besoin
  let cap = 0, sx, sy, sz, lf, lb;
  function reserver(n) {
    if (n <= cap) return;
    cap = Math.ceil(n * 1.3);
    sx = new Float32Array(cap); sy = new Float32Array(cap); sz = new Float32Array(cap);
    lf = new Float32Array(3 * cap); lb = new Float32Array(3 * cap); // lumière reçue par la face avant / arrière
  }

  const vp = new T.Matrix4(), mvp = new T.Matrix4(), mn = new T.Matrix3(), dir = new T.Vector3();
  const lumieres = { ciel: [0, 0, 0], sol: [0, 0, 0], soleils: [] };

  function eclairage(scene) {
    lumieres.ciel = [0, 0, 0]; lumieres.sol = [0, 0, 0]; lumieres.soleils = [];
    for (const o of scene.children) {
      if (o.isHemisphereLight) {
        lumieres.ciel = [o.color.r * o.intensity, o.color.g * o.intensity, o.color.b * o.intensity];
        lumieres.sol = [o.groundColor.r * o.intensity, o.groundColor.g * o.intensity, o.groundColor.b * o.intensity];
      } else if (o.isDirectionalLight) {
        dir.copy(o.position).normalize();
        lumieres.soleils.push([dir.x, dir.y, dir.z, o.color.r * o.intensity, o.color.g * o.intensity, o.color.b * o.intensity]);
      }
    }
  }
  function eclairer(nx, ny, nz, out, k) {
    const t = 0.5 + 0.5 * ny, { ciel, sol, soleils } = lumieres;
    let r = sol[0] + (ciel[0] - sol[0]) * t, g = sol[1] + (ciel[1] - sol[1]) * t, b = sol[2] + (ciel[2] - sol[2]) * t;
    for (let i = 0; i < soleils.length; i++) {
      const s = soleils[i], d = nx * s[0] + ny * s[1] + nz * s[2];
      if (d > 0) { r += d * s[3]; g += d * s[4]; b += d * s[5]; }
    }
    out[k] = r * 0.3183; out[k + 1] = g * 0.3183; out[k + 2] = b * 0.3183; // division par π, comme three.js
  }

  // sommets : position à l'écran, profondeur, lumière reçue de chaque côté
  function preparer(mesh) {
    const geo = mesh.geometry, pos = geo.attributes.position.array, nor = geo.attributes.normal?.array;
    const n = pos.length / 3;
    reserver(n);
    mvp.multiplyMatrices(vp, mesh.matrixWorld);
    mn.getNormalMatrix(mesh.matrixWorld);
    const m = mvp.elements, q = mn.elements;
    for (let i = 0, k = 0; i < n; i++, k += 3) {
      const x = pos[k], y = pos[k + 1], z = pos[k + 2];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (w <= 1e-6) { sx[i] = NaN; continue; }
      sx[i] = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * W;
      sy[i] = (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * H;
      sz[i] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
      if (nor) {
        let nx = q[0] * nor[k] + q[3] * nor[k + 1] + q[6] * nor[k + 2];
        let ny = q[1] * nor[k] + q[4] * nor[k + 1] + q[7] * nor[k + 2];
        let nz = q[2] * nor[k] + q[5] * nor[k + 1] + q[8] * nor[k + 2];
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        eclairer(nx, ny, nz, lf, k);
        eclairer(-nx, -ny, -nz, lb, k);
      }
    }
    return n;
  }

  // ----- remplissage d'un triangle -----
  // genre 0 : couleur unie ; 1 : peau (image + muscles colorés) ; 2 : ombre transparente
  let genre = 0, ar = 1, ag = 1, ab = 1; // couleur de la matière (linéaire)
  let tex = null, uv = null, uvDiv = 1, paint = null, opacite = 1, vHaut = true;
  let tr = 0, tg = 0, tb = 0, tBias = 0, tGain = 1, tMost = 0;

  function triangle(i0, i1, i2) {
    const x0 = sx[i0], y0 = sy[i0], x1 = sx[i1], y1 = sy[i1], x2 = sx[i2], y2 = sy[i2];
    const aire = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (!(aire > 1e-9 || aire < -1e-9)) return; // aussi : sommet derrière la caméra (NaN)
    if (genre === 1 && aire > 0) return; // le corps est fermé : ses faces vues de dos sont toujours cachées
    let minX = Math.floor(Math.min(x0, x1, x2)), maxX = Math.ceil(Math.max(x0, x1, x2));
    let minY = Math.floor(Math.min(y0, y1, y2)), maxY = Math.ceil(Math.max(y0, y1, y2));
    if (minX < 0) minX = 0; if (minY < 0) minY = 0; if (maxX > W - 1) maxX = W - 1; if (maxY > H - 1) maxY = H - 1;
    if (minX > maxX || minY > maxY) return;
    const inv = 1 / aire;
    const L = aire < 0 ? lf : lb; // à l'écran (y vers le bas), une face vue de devant tourne dans ce sens
    const a0 = 3 * i0, a1 = 3 * i1, a2 = 3 * i2;
    const z0 = sz[i0], z1 = sz[i1], z2 = sz[i2];
    const d0 = (y1 - y2) * inv, d1 = (y2 - y0) * inv, d2 = -d0 - d1;
    let u0 = 0, v0 = 0, u1 = 0, v1 = 0, u2 = 0, v2 = 0, p0 = 0, p1 = 0, p2 = 0;
    if (genre) {
      u0 = uv[2 * i0] / uvDiv; v0 = uv[2 * i0 + 1] / uvDiv; u1 = uv[2 * i1] / uvDiv; v1 = uv[2 * i1 + 1] / uvDiv; u2 = uv[2 * i2] / uvDiv; v2 = uv[2 * i2 + 1] / uvDiv;
      if (genre === 1) { p0 = paint[i0]; p1 = paint[i1]; p2 = paint[i2]; }
    }
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5, px = minX + 0.5;
      let w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * inv;
      let w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * inv;
      // sur cette ligne, on ne parcourt que les pixels à l'intérieur du triangle
      let a = 0, b = maxX - minX;
      const w2d = 1 - w0 - w1;
      if (d0 > 0) { const t = -w0 / d0; if (t > a) a = t; } else if (d0 < 0) { const t = -w0 / d0; if (t < b) b = t; } else if (w0 < 0) continue;
      if (d1 > 0) { const t = -w1 / d1; if (t > a) a = t; } else if (d1 < 0) { const t = -w1 / d1; if (t < b) b = t; } else if (w1 < 0) continue;
      if (d2 > 0) { const t = -w2d / d2; if (t > a) a = t; } else if (d2 < 0) { const t = -w2d / d2; if (t < b) b = t; } else if (w2d < 0) continue;
      const xa = Math.ceil(a - 1e-4), xb = Math.floor(b + 1e-4);
      if (xa > xb) continue;
      w0 += xa * d0; w1 += xa * d1;
      let o = y * W + minX + xa;
      for (let x = xa; x <= xb; x++, o++, w0 += d0, w1 += d1) {
        const w2 = 1 - w0 - w1;
        const z = w0 * z0 + w1 * z1 + w2 * z2;
        if (z >= zbuf[o]) continue;
        const k = 4 * o;
        if (genre === 2) {
          // ombre : du noir plus ou moins opaque, posé par-dessus ce qui est déjà dessiné
          const tx = Math.min(tex.w - 1, Math.max(0, ((w0 * u0 + w1 * u1 + w2 * u2) * tex.w) | 0));
          const vv = w0 * v0 + w1 * v1 + w2 * v2;
          const ty = Math.min(tex.h - 1, Math.max(0, ((vHaut ? vv : 1 - vv) * tex.h) | 0));
          const sa = (tex.d[4 * (ty * tex.w + tx) + 3] / 255) * opacite;
          if (sa <= 0.004) continue;
          const da = pix[k + 3] / 255, oa = sa + da * (1 - sa), f = (da * (1 - sa)) / oa;
          pix[k] *= f; pix[k + 1] *= f; pix[k + 2] *= f; pix[k + 3] = Math.round(oa * 255);
          continue;
        }
        zbuf[o] = z;
        let r = ar, g = ag, b = ab;
        if (genre === 1) {
          const tx = Math.min(tex.w - 1, Math.max(0, ((w0 * u0 + w1 * u1 + w2 * u2) * tex.w) | 0));
          const ty = Math.min(tex.h - 1, Math.max(0, ((w0 * v0 + w1 * v1 + w2 * v2) * tex.h) | 0));
          const t = 4 * (ty * tex.w + tx);
          r *= VERS_LIN[tex.d[t]]; g *= VERS_LIN[tex.d[t + 1]]; b *= VERS_LIN[tex.d[t + 2]];
          let m = tBias + (w0 * p0 + w1 * p1 + w2 * p2) * tGain;
          if (m > 0) {
            if (m > 1) m = 1;
            m = m * m * (3 - 2 * m) * tMost;
            r += (tr - r) * m; g += (tg - g) * m; b += (tb - b) * m;
          }
        }
        r *= w0 * L[a0] + w1 * L[a1] + w2 * L[a2];
        g *= w0 * L[a0 + 1] + w1 * L[a1 + 1] + w2 * L[a2 + 1];
        b *= w0 * L[a0 + 2] + w1 * L[a1 + 2] + w2 * L[a2 + 2];
        pix[k] = VERS_ECRAN[r >= 1 ? N : (r * N) | 0];
        pix[k + 1] = VERS_ECRAN[g >= 1 ? N : (g * N) | 0];
        pix[k + 2] = VERS_ECRAN[b >= 1 ? N : (b * N) | 0];
        pix[k + 3] = 255;
      }
    }
  }

  function matiere(mat, geo) {
    if (mat.transparent) {
      genre = 2; tex = pixels(mat.map); opacite = mat.opacity ?? 1;
      uv = geo.attributes.uv.array; uvDiv = 1; vHaut = mat.map.flipY === false;
      return;
    }
    ar = mat.color.r; ag = mat.color.g; ab = mat.color.b;
    if (mat.map && geo.attributes.paint && geo.attributes.uv) {
      genre = 1; tex = pixels(mat.map);
      const a = geo.attributes.uv;
      uv = a.array; uvDiv = a.normalized ? 65535 : 1;
      paint = geo.attributes.paint.array;
      tr = teinte.tint.value.r; tg = teinte.tint.value.g; tb = teinte.tint.value.b;
      tBias = teinte.bias.value; tGain = teinte.gain.value; tMost = teinte.most.value;
    } else genre = 0;
  }

  function dessiner(mesh) {
    const geo = mesh.geometry;
    const n = preparer(mesh);
    const idx = geo.index?.array;
    const total = idx ? idx.length : n;
    const mats = Array.isArray(mesh.material) ? mesh.material : null;
    const groupes = mats && geo.groups.length ? geo.groups : [{ start: 0, count: total, materialIndex: 0 }];
    for (const gr of groupes) {
      matiere(mats ? mats[gr.materialIndex] : mesh.material, geo);
      const fin = Math.min(total, gr.start + gr.count);
      if (idx) for (let i = gr.start; i + 2 < fin; i += 3) triangle(idx[i], idx[i + 1], idx[i + 2]);
      else for (let i = gr.start; i + 2 < fin; i += 3) triangle(i, i + 1, i + 2);
    }
  }

  function parcourir(o, pleins, voiles) {
    if (!o.visible) return;
    if (o.isMesh) (((Array.isArray(o.material) ? o.material[0] : o.material).transparent) ? voiles : pleins).push(o);
    for (const c of o.children) parcourir(c, pleins, voiles);
  }

  return {
    domElement: canvas,
    setSize(w, h) {
      W = w; H = h; canvas.width = w; canvas.height = h;
      image = ctx.createImageData(w, h); pix = image.data; zbuf = new Float32Array(w * h);
    },
    render(scene, cam) {
      scene.updateMatrixWorld();
      cam.updateMatrixWorld();
      vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      eclairage(scene);
      pix.fill(0);
      zbuf.fill(Infinity);
      const pleins = [], voiles = [];
      parcourir(scene, pleins, voiles);
      for (const m of pleins) dessiner(m);
      for (const m of voiles) dessiner(m); // les ombres en dernier, par-dessus
      ctx.putImageData(image, 0, 0);
    },
  };
}
