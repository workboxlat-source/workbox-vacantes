// Genera docs/img/<id>.jpg para cada vacante activa de Talenteca y docs/feed.xml para la automatización de redes.
// Corre en GitHub Actions cada 2 horas. Solo renderiza las imágenes que faltan.
import fs from 'node:fs';
import { fetchList, fetchDetail } from '../lib/talenteca.js';
import { renderCard } from '../lib/card.js';
import { SITE, jobPath, niceTitle, niceLocation, salary, slugify } from '../lib/render.js';

const IMG_BASE = process.env.IMG_BASE; // p. ej. https://usuario.github.io/workbox-vacantes
const OUT = 'docs';
fs.mkdirSync(`${OUT}/img`, { recursive: true });

const xesc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hashtag = (s) => '#' + slugify(s).replace(/-/g, '');

function caption(job) {
  const parts = String(job.location || '').split(/[,-]/).map((s) => s.trim()).filter(Boolean);
  const tags = ['#empleo', '#vacantes', '#trabajo', '#bolsadetrabajo', '#empleomexico'];
  if (parts.length) tags.push(hashtag(parts[parts.length - 1]));
  if (job.area) tags.push(hashtag(job.area.split(/[\/,]/)[0]));
  const summary = job.summary ? job.summary.replace(/\s*\S*$/, '') + '…' : '';
  return [
    `🔎 Vacante: ${niceTitle(job.title)}`,
    `📍 ${niceLocation(job.location)}`,
    `💰 ${salary(job)}`,
    '',
    summary,
    '',
    '👉 Postúlate en vacantes.workboxlat.com (enlace en nuestra bio)',
    '',
    [...new Set(tags)].join(' ') + ' #Workbox',
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
}

const state = fs.existsSync(`${OUT}/state.json`) ? JSON.parse(fs.readFileSync(`${OUT}/state.json`, 'utf8')) : {};
const jobs = await fetchList();
const items = [];
let rendered = 0;

for (const j of jobs) {
  let job = j;
  const file = `${OUT}/img/${j.id}.jpg`;
  if (!state[j.id] || !fs.existsSync(file)) {
    const d = await fetchDetail(j.id).catch(() => null);
    if (d && d.active === false) continue;
    job = { ...j, ...(d || {}), title: j.title, area: j.area || d?.area };
    fs.writeFileSync(file, await renderCard(job));
    state[j.id] = { title: job.title, location: job.location, min: job.min, max: job.max, area: job.area, level: job.level, summary: job.summary, first: new Date().toISOString() };
    rendered++;
  } else {
    job = { ...j, ...state[j.id] };
  }
  items.push(job);
}

// Quita imágenes y estado de vacantes que ya no están activas.
const active = new Set(items.map((j) => j.id));
for (const f of fs.readdirSync(`${OUT}/img`)) if (!active.has(f.replace('.jpg', ''))) fs.unlinkSync(`${OUT}/img/${f}`);
for (const id of Object.keys(state)) if (!active.has(id)) delete state[id];

// Feed: de la más antigua a la más nueva no importa para Make; usamos la fecha en que la vimos por primera vez.
items.sort((a, b) => (state[b.id].first || '').localeCompare(state[a.id].first || ''));
const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Vacantes Workbox</title><link>${SITE}/</link><description>Vacantes activas de Workbox</description><language>es-MX</language>${items.map((j) => `<item><title>${xesc(niceTitle(j.title))}</title><link>${SITE}${jobPath(j)}</link><guid isPermaLink="false">${j.id}</guid><pubDate>${new Date(state[j.id].first).toUTCString()}</pubDate><description>${xesc(caption(j))}</description><enclosure url="${IMG_BASE}/img/${j.id}.jpg" type="image/jpeg" length="${fs.statSync(`${OUT}/img/${j.id}.jpg`).size}"/></item>`).join('')}</channel></rss>`;
fs.writeFileSync(`${OUT}/feed.xml`, feed);
fs.writeFileSync(`${OUT}/state.json`, JSON.stringify(state, null, 1));
fs.writeFileSync(`${OUT}/index.html`, '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Workbox</title><p>Imágenes de vacantes de Workbox. Ver <a href="https://vacantes.workboxlat.com">vacantes.workboxlat.com</a>.</p>');
fs.writeFileSync(`${OUT}/robots.txt`, 'User-agent: *\nDisallow: /\n');
console.log(`Vacantes activas: ${items.length}. Imágenes nuevas: ${rendered}.`);
