// Genera la imagen de cada vacante (1080×1350, formato vertical de Instagram) como JPEG.
import { ATLAS_META, ATLAS_Z } from './atlas.js';
import { encodeJPEG } from './jpeg.js';
import { niceTitle, niceLocation, salary, region } from './render.js';

const W = 1080, H = 1350;
const C = {
  navy: [11, 31, 51], navy2: [20, 44, 68], green: [23, 112, 90], mint: [127, 209, 185],
  white: [255, 255, 255], soft: [201, 214, 227], muted: [159, 178, 198],
};

let ATLAS = null;
async function atlas() {
  if (ATLAS) return ATLAS;
  const bin = Uint8Array.from(atob(ATLAS_Z), (c) => c.charCodeAt(0));
  const ds = new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'));
  ATLAS = new Uint8Array(await new Response(ds).arrayBuffer());
  return ATLAS;
}

function canvas() {
  const px = new Uint8Array(W * H * 3);
  const blend = (x, y, col, a) => {
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const p = (y * W + x) * 3;
    if (a >= 1) { px[p] = col[0]; px[p+1] = col[1]; px[p+2] = col[2]; return; }
    px[p] += (col[0] - px[p]) * a; px[p+1] += (col[1] - px[p+1]) * a; px[p+2] += (col[2] - px[p+2]) * a;
  };
  const rect = (x, y, w, h, col) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) blend(i, j, col, 1); };
  const circle = (cx, cy, r, col, alpha = 1, ring = 0) => {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      let a = Math.min(1, Math.max(0, r - d + 0.5));
      if (ring) a *= Math.min(1, Math.max(0, d - (r - ring) + 0.5));
      blend(x, y, col, a * alpha);
    }
  };
  const roundRect = (x, y, w, h, r, col) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const dx = Math.max(x + r - i - 0.5, 0, i + 0.5 - (x + w - r)), dy = Math.max(y + r - j - 0.5, 0, j + 0.5 - (y + h - r));
      const a = Math.min(1, Math.max(0, r - Math.hypot(dx, dy) + 0.5));
      blend(i, j, col, a);
    }
  };
  return { px, blend, rect, circle, roundRect };
}

function textTools(cv, raw) {
  const glyph = (font, ch) => ATLAS_META[font].g[ch] || ATLAS_META[font].g['?'];
  const measure = (font, s, ls = 0) => [...s].reduce((w, ch) => w + glyph(font, ch)[5] + ls, 0) - (s ? ls : 0);
  const draw = (font, s, x, y, col, ls = 0) => {
    let pen = x;
    for (const ch of s) {
      const [off, w, h, ox, oy, adv] = glyph(font, ch);
      const gx = Math.round(pen + ox), gy = Math.round(y + oy);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const a = raw[off + j * w + i];
        if (a) cv.blend(gx + i, gy + j, col, a / 255);
      }
      pen += adv + ls;
    }
    return pen;
  };
  const wrap = (font, s, maxW) => {
    const words = s.split(/\s+/); const lines = []; let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (measure(font, t) <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return lines;
  };
  return { measure, draw, wrap };
}

// Reemplaza caracteres que el atlas no tiene (p. ej. comillas raras) por equivalentes.
const clean = (s) => String(s).normalize('NFC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7EÁÉÍÓÚÜÑáéíóúüñ¿¡–—·•«»°ºª€]/g, '');

export async function renderCard(job) {
  const raw = await atlas();
  const cv = canvas();
  const T = textTools(cv, raw);
  const M = 90;

  // Fondo azul marino con círculos decorativos (el "filtro" de Workbox)
  cv.rect(0, 0, W, H, C.navy);
  cv.circle(W + 40, 250, 420, C.navy2, 1);
  cv.circle(W + 40, 250, 300, C.green, 0.35, 2);
  cv.circle(W + 40, 250, 200, C.mint, 0.5, 2);
  cv.circle(W - 150, 250, 18, C.mint, 1);

  // Marca
  const [loff, lw, lh] = ATLAS_META.logo;
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) {
    const a = raw[loff + j * lw + i]; if (a) cv.blend(M + i, 96 + j, C.mint, a / 255);
  }
  T.draw('caps', 'WORKBOX', M + lw + 20, 140, C.white, 7);

  // Etiqueta
  const tag = 'ESTAMOS CONTRATANDO';
  const tw = T.measure('caps', tag, 3);
  cv.roundRect(M, 300, tw + 48, 54, 27, C.green);
  T.draw('caps', tag, M + 24, 336, C.white, 3);

  // Título (hasta 4 líneas; reduce tamaño si no cabe)
  const title = clean(niceTitle(job.title));
  let font = 'title', lines = T.wrap(font, title, W - 2 * M);
  if (lines.length > 3) { font = 'title2'; lines = T.wrap(font, title, W - 2 * M).slice(0, 4); }
  const lhT = font === 'title' ? 100 : 82;
  let y = 470;
  for (const ln of lines) { T.draw(font, ln, M, y, C.white); y += lhT; }

  // Datos
  y += 40;
  cv.rect(M, y, 80, 4, C.mint);
  y += 80;
  const row = (label, value, f = 'meta', col = C.soft) => {
    T.draw('caps', label, M, y, C.muted, 3);
    y += 50;
    const v = T.wrap(f, clean(value), W - 2 * M).slice(0, 2);
    for (const l of v) { T.draw(f, l, M, y, col); y += 50; }
    y += 30;
  };
  row('UBICACIÓN', niceLocation(job.location));
  row('SUELDO', salary(job), 'bold', C.mint);
  if (job.area && y < 1080) row('ÁREA', job.area);

  // Pie
  cv.rect(0, H - 150, W, 150, C.green);
  T.draw('small', 'Postúlate en', M, H - 88, [210, 240, 230]);
  T.draw('bold', 'vacantes.workboxlat.com', M, H - 40, C.white);
  const arrowX = W - M - 60;
  cv.circle(arrowX + 30, H - 75, 30, C.white, 1);
  cv.rect(arrowX + 16, H - 77, 26, 4, C.green);
  for (let k = 0; k < 10; k++) { cv.rect(arrowX + 32 + k, H - 86 + k, 4, 4, C.green); cv.rect(arrowX + 32 + k, H - 68 - k, 4, 4, C.green); }

  return encodeJPEG(cv.px, W, H, 88);
}
