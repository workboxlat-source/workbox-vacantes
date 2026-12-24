// Plantillas compartidas: las usa la Function de Cloudflare Pages y el generador de la vista previa.

export const SITE = 'https://vacantes.workboxlat.com';
export const MAIN = 'https://www.workboxlat.com';
export const CAL = 'https://tidycal.com/workbox/llamada';
export const TALENTECA_COMPANY = 'https://www.talenteca.com/mexico/bolsa-de-trabajo-workbox';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function slugify(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
}

const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e', 'en', 'para', 'con', 'a', 'o']);
// Acentos que suelen faltar en títulos de vacantes (solo palabras sin ambigüedad).
const ACCENTS = {
  almacen: 'almacén', logistica: 'logística', logistico: 'logístico', tecnico: 'técnico', tecnica: 'técnica',
  ingenieria: 'ingeniería', cuantificacion: 'cuantificación', mecanico: 'mecánico', electrico: 'eléctrico',
  electricas: 'eléctricas', electricos: 'eléctricos', electronico: 'electrónico', mecatronico: 'mecatrónico',
  administracion: 'administración', direccion: 'dirección', produccion: 'producción', atencion: 'atención',
  informacion: 'información', analisis: 'análisis', credito: 'crédito', nomina: 'nómina', tecnologia: 'tecnología',
  comunicacion: 'comunicación', construccion: 'construcción', operacion: 'operación', publico: 'público',
  quimico: 'químico', quimica: 'química', juridico: 'jurídico', juridica: 'jurídica', medico: 'médico', medica: 'médica',
  ingles: 'inglés', economico: 'económico', gestion: 'gestión', seleccion: 'selección', atraccion: 'atracción',
  capacitacion: 'capacitación', facturacion: 'facturación', telefonico: 'telefónico', grafico: 'gráfico', grafica: 'gráfica',
  arquitectonico: 'arquitectónico', hidraulico: 'hidráulico', energia: 'energía', region: 'región',
  supervision: 'supervisión', coordinacion: 'coordinación', planeacion: 'planeación', programacion: 'programación',
  psicologo: 'psicólogo', psicologia: 'psicología', farmaceutico: 'farmacéutico', diseno: 'diseño',
  disenador: 'diseñador', disenadora: 'diseñadora', contabilidad: 'contabilidad', practicas: 'prácticas',
  logisticas: 'logísticas', tecnicos: 'técnicos', mecanica: 'mecánica', electrica: 'eléctrica',
  instalacion: 'instalación', instalaciones: 'instalaciones', recepcion: 'recepción', relacion: 'relación',
  investigacion: 'investigación', innovacion: 'innovación', organizacion: 'organización', estrategico: 'estratégico',
};
function fixWords(s) {
  return s
    .replace(/\b(de|del|y|en|para|con)([A-ZÁÉÍÓÚÑ][a-záéíóúñ])/g, '$1 $2')
    .replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g, (w) => {
      const r = ACCENTS[w.toLowerCase()];
      if (!r || r === w.toLowerCase()) return w;
      if (w === w.toUpperCase()) return r.toUpperCase();
      if (w[0] === w[0].toUpperCase()) return r[0].toUpperCase() + r.slice(1);
      return r;
    });
}

export function niceTitle(t) {
  let s = fixWords(String(t || '').replace(/\s+/g, ' ').trim());
  if (s && s === s.toUpperCase()) {
    s = s.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  return s.replace(/\bJR\b/g, 'Jr.').replace(/\bJr\b(?!\.)/g, 'Jr.').replace(/\bOTIS\b/g, 'Otis');
}

export function niceLocation(l) {
  return String(l || '').replace(/\bLoms\b/g, 'Lomas').replace(/\bDe\b/g, 'de').replace(/\s+/g, ' ').trim();
}

export function region(l) {
  const parts = String(l || '').split(',');
  return parts[parts.length - 1].trim() || 'México';
}

const mxn = (n) => '$' + Number(n).toLocaleString('en-US');
export function salary(job) {
  if (job.min && job.max && job.max > job.min) return `${mxn(job.min)} – ${mxn(job.max)} al mes`;
  if (job.min) return `${mxn(job.min)} al mes`;
  if (job.salaryText) return job.salaryText;
  return 'Sueldo a convenir';
}

export function ago(job, now = Date.now()) {
  if (job.pubMs) {
    const d = Math.floor((now - job.pubMs) / 86400000);
    if (d <= 0) return 'Publicada hoy';
    if (d === 1) return 'Publicada hace 1 día';
    if (d < 14) return `Publicada hace ${d} días`;
    if (d < 60) return `Publicada hace ${Math.floor(d / 7)} semanas`;
    return `Publicada hace ${Math.floor(d / 30)} meses`;
  }
  if (job.ago) return 'Publicada ' + job.ago.replace(/^publicado\s*/i, '');
  return '';
}

export const jobPath = (job) => `/vacante/${slugify(niceTitle(job.title))}-${job.id}`;
export const applyUrl = (job) => `https://www.talenteca.com/empleos?j_id=${job.id}`;

// Limpia la descripción HTML de Talenteca: solo etiquetas de texto básicas, sin atributos.
export function cleanHtml(html) {
  let h = String(html || '');
  h = h.replace(/<em>\s*Este empleo viene de[\s\S]*$/i, '');
  h = h.replace(/<(script|style|iframe|object)[\s\S]*?<\/\1>/gi, '');
  h = h.replace(/<(\/?)(\w+)[^>]*>/g, (m, close, tag) => {
    tag = tag.toLowerCase();
    if (tag === 'b') tag = 'strong';
    if (tag === 'i') tag = 'em';
    return ['p', 'br', 'ul', 'ol', 'li', 'strong', 'em', 'h3', 'h4'].includes(tag) ? `<${close}${tag}>` : '';
  });
  h = h.replace(/(<br>\s*){2,}/g, '<br>').replace(/<p>\s*<\/p>/g, '').trim();
  return h;
}

const ICON = {
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cash: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  level: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h4v-6H4zM10 19h4V9h-4zM16 19h4V5h-4z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
};

export const CSS = `
:root{--navy:#0B1F33;--ink:#1d3247;--slate:#43566B;--muted:#6f7a8c;--green:#17705A;--green-d:#105a48;--mint:#7FD1B9;--mint-bg:#eaf6f2;--line:#E6EBF0;--bg:#F4F6F8;--white:#fff;--r:14px}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--slate);background:var(--white);font-size:16px;line-height:1.6}
a{color:inherit}img{max-width:100%}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}
.serif{font-family:Newsreader,Georgia,serif;font-weight:500;color:var(--navy);letter-spacing:-.01em}
svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
/* header */
.hdr{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.94);backdrop-filter:saturate(1.4) blur(8px);border-bottom:1px solid var(--line)}
.hdr .wrap{display:flex;align-items:center;justify-content:space-between;height:72px;gap:16px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none}
.brand i{display:block;width:40px;height:26px;background:url(/assets/logo.png) center/contain no-repeat}
.brand b{font-family:Poppins,Manrope,sans-serif;font-weight:700;font-size:16px;letter-spacing:5px;color:var(--green)}
.brand span{font-size:12px;font-weight:600;color:var(--muted);border-left:1px solid var(--line);padding-left:10px;margin-left:2px;letter-spacing:.02em}
.nav{display:flex;align-items:center;gap:22px;font-size:14px;font-weight:600;color:var(--navy)}
.nav a{text-decoration:none}.nav a:hover{color:var(--green)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--green);color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 22px;border-radius:10px;border:0;cursor:pointer;transition:background .15s,transform .15s;font-family:inherit}
.btn:hover{background:var(--green-d)}.btn:active{transform:translateY(1px)}
.btn.ghost{background:transparent;color:var(--navy);border:1px solid #c9d6e3}.btn.ghost:hover{border-color:var(--navy);background:transparent}
.btn.sm{padding:10px 16px;font-size:14px}
/* hero */
.hero{background:var(--bg);border-bottom:1px solid var(--line);padding:64px 0 40px}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--green)}
.eyebrow:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--green);box-shadow:0 0 0 4px rgba(23,112,90,.15)}
.hero h1{font-size:clamp(38px,5.2vw,60px);line-height:1.04;margin:16px 0 14px}
.hero h1 em{font-style:italic;color:var(--green)}
.hero p.lead{font-size:18px;max-width:620px;margin:0;color:var(--slate)}
.stats{display:flex;gap:28px;margin-top:26px;font-size:14px;color:var(--muted)}
.stats b{display:block;font-family:Newsreader,Georgia,serif;font-size:30px;font-weight:500;color:var(--navy);line-height:1.1}
/* search */
.filters{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:10px;margin-top:34px;background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:10px;box-shadow:0 10px 30px -18px rgba(11,31,51,.35)}
.field{display:flex;align-items:center;gap:10px;padding:0 14px;border-radius:10px;background:var(--bg);color:var(--muted)}
.field input,.field select{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:15px;color:var(--navy);padding:14px 0;outline:none;appearance:none}
.field:focus-within{box-shadow:0 0 0 2px var(--mint)}
.field select{cursor:pointer;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2343566B' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") right center/16px no-repeat;padding-right:22px}
/* list */
.main{padding:40px 0 72px}
.layout{display:grid;grid-template-columns:1fr 320px;gap:32px;align-items:start}
.count{font-size:14px;color:var(--muted);margin:0 0 14px}.count b{color:var(--navy)}
.jobs{display:grid;gap:12px}
.job{display:block;text-decoration:none;background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:22px 24px;transition:border-color .15s,box-shadow .15s,transform .15s;position:relative}
.job:hover{border-color:#c9d6e3;box-shadow:0 14px 34px -22px rgba(11,31,51,.45);transform:translateY(-1px)}
.job .top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.job h2{font-family:Newsreader,Georgia,serif;font-weight:500;font-size:23px;line-height:1.2;color:var(--navy);margin:0}
.job .area{flex:none;font-size:12px;font-weight:700;color:var(--green);background:var(--mint-bg);padding:5px 10px;border-radius:999px;white-space:nowrap}
.meta{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 0;font-size:14px;color:var(--slate)}
.meta span{display:inline-flex;align-items:center;gap:6px}.meta svg{color:var(--green)}
.meta .sal{color:var(--navy);font-weight:700}
.job p{margin:12px 0 0;font-size:15px;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.job .go{display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:13px;color:var(--muted)}
.job .go b{display:inline-flex;align-items:center;gap:6px;color:var(--green);font-size:14px}
.empty{display:none;text-align:center;padding:48px 20px;border:1px dashed #c9d6e3;border-radius:var(--r);color:var(--muted)}
.more{text-align:center;margin-top:22px}
/* aside */
aside{position:sticky;top:96px;display:grid;gap:14px}
.card{border:1px solid var(--line);border-radius:var(--r);padding:24px;background:#fff}
.card.dark{background:var(--navy);border-color:var(--navy);color:#c9d6e3}
.card.dark h3{color:#fff}
.card h3{font-family:Newsreader,Georgia,serif;font-weight:500;font-size:22px;line-height:1.2;margin:8px 0 8px;color:var(--navy)}
.card p{margin:0 0 16px;font-size:14.5px}
.card .k{font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--mint)}
.card .k.g{color:var(--green)}
.card ul{list-style:none;margin:0 0 18px;padding:0;font-size:14px;display:grid;gap:8px}
.card li{display:flex;gap:8px}.card li:before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:var(--mint);margin-top:9px}
.card .btn{width:100%}
.card small{display:block;margin-top:10px;font-size:12.5px;color:#9fb2c6;text-align:center}
/* detail */
.crumb{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--slate);text-decoration:none}
.crumb:hover{color:var(--green)}
.dhero{background:var(--bg);border-bottom:1px solid var(--line);padding:36px 0 34px}
.dhero h1{font-size:clamp(32px,4.4vw,50px);line-height:1.08;margin:18px 0 6px}
.dhero .meta{font-size:15px;gap:8px 22px;margin-top:16px}
.dhero .cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.desc{font-size:16.5px;line-height:1.75;color:#2f4357}
.desc strong{color:var(--navy)}
.desc p{margin:0 0 14px}.desc ul{margin:0 0 18px;padding-left:20px}.desc li{margin:4px 0}
.desc p>strong:only-child{display:block;font-family:Newsreader,Georgia,serif;font-weight:500;font-size:24px;margin-top:26px}
.facts{display:grid;gap:12px;margin:0;font-size:14px}
.facts div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding-bottom:10px}
.facts dt{color:var(--muted)}.facts dd{margin:0;color:var(--navy);font-weight:700;text-align:right}
.note{font-size:13px;color:var(--muted);margin-top:22px;padding:14px 16px;background:var(--bg);border-radius:10px}
.related{margin-top:48px}.related h2{font-size:28px;margin:0 0 16px}
.sticky-apply{display:none}
/* b2b band */
.band{background:var(--navy);color:#c9d6e3}
.band .wrap{display:flex;align-items:center;justify-content:space-between;gap:28px;padding-top:44px;padding-bottom:44px}
.band h2{color:#fff;font-size:clamp(26px,3vw,34px);line-height:1.15;margin:6px 0 8px;max-width:640px}
.band p{margin:0;max-width:600px}
/* footer */
footer{border-top:1px solid var(--line);padding:32px 0;font-size:13.5px;color:var(--muted)}
footer .wrap{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
footer a{text-decoration:none;font-weight:600;color:var(--slate)}footer a:hover{color:var(--green)}
footer nav{display:flex;gap:18px;flex-wrap:wrap}
@media (max-width:960px){.layout{grid-template-columns:1fr}aside{position:static}.filters{grid-template-columns:1fr 1fr}.filters .field:first-child{grid-column:1/-1}}
@media (max-width:640px){.wrap{padding:0 18px}.nav a.hide-m,.brand span{display:none}.hero{padding:44px 0 28px}.filters{grid-template-columns:1fr}.job{padding:18px}.job .top{flex-direction:column;gap:8px}.job h2{font-size:21px}.band .wrap{flex-direction:column;align-items:flex-start}.dhero .cta .btn{width:100%}.dhero .cta .btn.ghost{display:none}
.sticky-apply{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:30;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line);box-shadow:0 -8px 24px -16px rgba(11,31,51,.4)}.sticky-apply .btn{width:100%}body.detail{padding-bottom:80px}}
`;

const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,500&family=Poppins:wght@700&display=swap" rel="stylesheet">';

function header() {
  return `<header class="hdr"><div class="wrap">
<a class="brand" href="/" aria-label="Workbox · Vacantes"><i></i><b>WORKBOX</b><span>Vacantes</span></a>
<nav class="nav"><a href="/" class="hide-m">Vacantes activas</a><a href="${MAIN}" class="hide-m">Para empresas</a><a class="btn sm ghost" href="${TALENTECA_COMPANY}" target="_blank" rel="noopener">Deja tu CV</a></nav>
</div></header>`;
}

function band() {
  return `<section class="band"><div class="wrap">
<div><span class="eyebrow" style="color:var(--mint)">Para empresas</span>
<h2 class="serif">¿Tu empresa necesita contratar a alguien así?</h2>
<p>Workbox encuentra y evalúa talento administrativo, especializado, gerencial y directivo en todo México. Presentación inicial de candidatos evaluados en menos de 72 horas y pago por éxito, sin anticipos.</p></div>
<a class="btn" href="${CAL}" target="_blank" rel="noopener">Agenda una llamada de 15 minutos ${ICON.arrow}</a>
</div></section>`;
}

function footer() {
  return `<footer><div class="wrap">
<span>© ${new Date().getFullYear()} Workbox · Reclutamiento y headhunting en México</span>
<nav><a href="${MAIN}">workboxlat.com</a><a href="${MAIN}/headhunting">Headhunting</a><a href="${MAIN}/reclutamiento-y-seleccion-de-personal">Reclutamiento y Selección</a></nav>
</div></footer>`;
}

export function layout({ title, description, canonical, body, jsonld = [], bodyClass = '', css = CSS, robots = 'index,follow' }) {
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('');
  return `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="robots" content="${robots}">
<link rel="canonical" href="${canonical}"><link rel="icon" href="/assets/logo.png">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="Workbox">
${FONTS}<style>${css}</style>${ld}</head><body class="${bodyClass}">${header()}${body}${footer()}</body></html>`;
}

function card(job, now) {
  const area = job.area || '';
  return `<a class="job" href="${jobPath(job)}" data-q="${esc((niceTitle(job.title) + ' ' + area + ' ' + job.location + ' ' + (job.summary || '')).toLowerCase())}" data-area="${esc(area)}" data-region="${esc(region(job.location))}">
<div class="top"><h2>${esc(niceTitle(job.title))}</h2>${area ? `<span class="area">${esc(area)}</span>` : ''}</div>
<div class="meta"><span>${ICON.pin}${esc(niceLocation(job.location))}</span><span class="sal">${ICON.cash}${esc(salary(job))}</span>${job.level ? `<span>${ICON.level}${esc(job.level)}</span>` : ''}</div>
${job.summary ? `<p>${esc(job.summary)}</p>` : ''}
<div class="go"><span>${esc(ago(job, now))}</span><b>Ver vacante ${ICON.arrow}</b></div></a>`;
}

const asideList = () => `<aside>
<div class="card"><span class="k g">Candidatos</span><h3>¿No ves tu vacante ideal?</h3><p>Deja tu CV en nuestra bolsa de trabajo y te contactamos cuando abramos una posición con tu perfil.</p><a class="btn ghost" href="${TALENTECA_COMPANY}" target="_blank" rel="noopener">Dejar mi CV</a></div>
<div class="card dark"><span class="k">Para empresas</span><h3>Menos CVs. Mejores candidatos.</h3>
<ul><li>Primeros candidatos evaluados en menos de 72 horas</li><li>Pago por éxito, sin anticipos</li><li>Garantía de reemplazo sin costo</li></ul>
<a class="btn" href="${CAL}" target="_blank" rel="noopener">Agenda una llamada de 15 min</a><small>Solo para empresas que buscan contratar</small></div>
</aside>`;

export function listPage(jobs, { now = Date.now(), css } = {}) {
  const areas = [...new Set(jobs.map((j) => j.area).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const regions = [...new Set(jobs.map((j) => region(j.location)))].sort((a, b) => a.localeCompare(b, 'es'));
  const body = `<section class="hero"><div class="wrap">
<span class="eyebrow">${jobs.length} vacantes activas</span>
<h1 class="serif">Vacantes en empresas que <em>sí</em> están contratando</h1>
<p class="lead">Posiciones que Workbox está cubriendo para empresas en todo México: administración, finanzas, construcción, arquitectura, ventas, operaciones y dirección.</p>
<div class="filters" role="search">
<label class="field">${ICON.search}<input id="q" type="search" placeholder="Puesto, área o palabra clave" aria-label="Buscar vacante"></label>
<label class="field"><select id="area" aria-label="Área"><option value="">Todas las áreas</option>${areas.map((a) => `<option>${esc(a)}</option>`).join('')}</select></label>
<label class="field"><select id="region" aria-label="Estado"><option value="">Todo México</option>${regions.map((r) => `<option>${esc(r)}</option>`).join('')}</select></label>
</div></div></section>
<section class="main"><div class="wrap layout"><div>
<p class="count" id="count"><b>${jobs.length}</b> vacantes</p>
<div class="jobs" id="jobs">${jobs.map((j) => card(j, now)).join('')}</div>
<div class="empty" id="empty">No encontramos vacantes con esos filtros. <a href="#" id="reset">Ver todas</a></div>
</div>${asideList()}</div></section>
<script>(function(){var q=document.getElementById('q'),a=document.getElementById('area'),r=document.getElementById('region'),items=[].slice.call(document.querySelectorAll('#jobs .job')),c=document.getElementById('count'),e=document.getElementById('empty');
function n(s){return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()}
function run(){var t=n(q.value.trim()),k=0;items.forEach(function(el){var ok=(!t||n(el.dataset.q).indexOf(t)>-1)&&(!a.value||el.dataset.area===a.value)&&(!r.value||el.dataset.region===r.value);el.style.display=ok?'':'none';if(ok)k++});c.innerHTML='<b>'+k+'</b> '+(k===1?'vacante':'vacantes');e.style.display=k?'none':'block'}
q.addEventListener('input',run);a.addEventListener('change',run);r.addEventListener('change',run);document.getElementById('reset').addEventListener('click',function(ev){ev.preventDefault();q.value='';a.value='';r.value='';run()})})();</script>`;
  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Vacantes activas de Workbox',
    itemListElement: jobs.map((j, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + jobPath(j), name: niceTitle(j.title) })),
  }];
  return layout({
    title: 'Vacantes activas | Bolsa de trabajo de Workbox',
    description: `${jobs.length} vacantes activas en empresas de todo México: administración, finanzas, construcción, arquitectura, ventas y dirección. Postúlate en línea.`,
    canonical: SITE + '/', body, jsonld, css,
  });
}

export function jobPostingLd(job) {
  const pub = job.pubMs ? new Date(job.pubMs) : new Date();
  const valid = new Date(pub.getTime() + 60 * 86400000);
  const ld = {
    '@context': 'https://schema.org/', '@type': 'JobPosting',
    title: niceTitle(job.title),
    description: job.html ? cleanHtml(job.html) : `<p>${esc(job.summary || '')}</p>`,
    identifier: { '@type': 'PropertyValue', name: 'Workbox', value: job.id },
    datePosted: pub.toISOString().slice(0, 10),
    validThrough: valid.toISOString(),
    employmentType: 'FULL_TIME',
    hiringOrganization: { '@type': 'Organization', name: 'Workbox', sameAs: MAIN, logo: SITE + '/assets/logo.png' },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.city || niceLocation(job.location).split(',')[0].split(' - ').pop(), addressRegion: job.regionName || region(job.location), addressCountry: 'MX', ...(job.cp ? { postalCode: job.cp } : {}) } },
    directApply: false,
  };
  if (job.min) {
    ld.baseSalary = { '@type': 'MonetaryAmount', currency: 'MXN', value: { '@type': 'QuantitativeValue', unitText: 'MONTH', ...(job.max && job.max > job.min ? { minValue: job.min, maxValue: job.max } : { value: job.min }) } };
  }
  return ld;
}

export function detailPage(job, related = [], { now = Date.now(), css, previewNote = '' } = {}) {
  const t = niceTitle(job.title);
  const descHtml = job.html ? cleanHtml(job.html) : `<p>${esc(job.summary || '')}</p>`;
  const body = `<section class="dhero"><div class="wrap">
<a class="crumb" href="/">${ICON.back} Todas las vacantes</a>
<h1 class="serif">${esc(t)}</h1>
<div class="meta"><span>${ICON.pin}${esc(niceLocation(job.location))}</span><span class="sal">${ICON.cash}${esc(salary(job))}</span>${job.level ? `<span>${ICON.level}${esc(job.level)}</span>` : ''}<span>${ICON.clock}${esc(ago(job, now))}</span></div>
<div class="cta"><a class="btn" href="${applyUrl(job)}" target="_blank" rel="noopener">Postularme a esta vacante ${ICON.arrow}</a><a class="btn ghost" href="/">Ver más vacantes</a></div>
</div></section>
<section class="main"><div class="wrap layout"><article>
<div class="desc">${descHtml}</div>${previewNote}
<p class="note">La postulación se completa en Talenteca, nuestra plataforma de reclutamiento. Revisamos cada perfil y contactamos a los candidatos que cumplen con los requisitos.</p>
${related.length ? `<div class="related"><h2 class="serif">Vacantes similares</h2><div class="jobs">${related.map((j) => card(j, now)).join('')}</div></div>` : ''}
</article>
<aside><div class="card"><span class="k g">Resumen</span><h3>${esc(t)}</h3>
<dl class="facts"><div><dt>Ubicación</dt><dd>${esc(region(job.location))}</dd></div><div><dt>Sueldo</dt><dd>${esc(salary(job))}</dd></div>${job.area ? `<div><dt>Área</dt><dd>${esc(job.area)}</dd></div>` : ''}${job.level ? `<div><dt>Nivel</dt><dd>${esc(job.level)}</dd></div>` : ''}<div><dt>Jornada</dt><dd>Tiempo completo</dd></div></dl>
<p></p><a class="btn" href="${applyUrl(job)}" target="_blank" rel="noopener">Postularme</a></div>
<div class="card dark"><span class="k">Para empresas</span><h3>¿Buscas un perfil así para tu empresa?</h3><p>Te presentamos candidatos evaluados en menos de 72 horas. Pago por éxito, sin anticipos.</p><a class="btn" href="${CAL}" target="_blank" rel="noopener">Agenda una llamada de 15 min</a><small>Solo para empresas que buscan contratar</small></div>
</aside></div></section>
<div class="sticky-apply"><a class="btn" href="${applyUrl(job)}" target="_blank" rel="noopener">Postularme a esta vacante</a></div>`;
  return layout({
    title: `${t} en ${region(job.location)} | Vacantes Workbox`,
    description: `Vacante de ${t} en ${niceLocation(job.location)}. ${salary(job)}. ${(job.summary || '').slice(0, 110)}`.trim(),
    canonical: SITE + jobPath(job), body, jsonld: [jobPostingLd(job)], bodyClass: 'detail', css,
  });
}
