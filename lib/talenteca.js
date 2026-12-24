// Lectura de vacantes desde la página pública de Workbox en Talenteca.
// Usa los mismos servicios JSON que carga talenteca.com/mexico/bolsa-de-trabajo-workbox (no documentados).

const BASE = 'https://www.talenteca.com';
const COMPANY = 'bolsa-de-trabajo-workbox';
const HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
  Origin: BASE,
  Referer: `${BASE}/mexico/${COMPANY}`,
  'User-Agent': 'Mozilla/5.0 (compatible; WorkboxVacantes/1.0; +https://vacantes.workboxlat.com)',
};

async function post(path, body) {
  const r = await fetch(BASE + path, { method: 'POST', headers: HEADERS, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Talenteca ${path} → ${r.status}`);
  return r.json();
}

const num = (s) => {
  const m = String(s || '').replace(/,/g, '').match(/\d{4,}/);
  return m ? Number(m[0]) : 0;
};

const strip = (t) => String(t || '').replace(/\s+/g, ' ').trim();

// Resumen: se salta el encabezado repetido (puesto, sueldo, horario) y toma el texto descriptivo.
function summarize(text) {
  const t = strip(text);
  const i = t.search(/Sobre la posici|Descripción del puesto|Objetivo del puesto|Empresa |Firma |Importante |Agencia |Buscamos |Estamos buscando/);
  return (i > 0 ? t.slice(i).replace(/^(Sobre la posición|Descripción del puesto)\s*/, '') : t).slice(0, 240);
}

export async function fetchList() {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const r = await post('/api/v1/company/company-public-page-search', { company_name: COMPANY, current_page: page, search_text: null, search_location: '' });
    const p = r?.cse?.payload;
    const list = p?.job_ad_list_for_public_profile || [];
    for (const j of list) {
      const id = new URL(j.job_ad_url).searchParams.get('j_id');
      if (!id || out.some((o) => o.id === id)) continue;
      out.push({
        id,
        title: j.position || j.title,
        location: j.clean_location_text || '',
        min: num(j.salary_as_text),
        salaryText: j.salary_as_text || '',
        area: j.industry_txt || '',
        ago: j.human_readable_job_ad_publish_date || '',
        summary: summarize(j.description_short_plain_text),
      });
    }
    if (!list.length || out.length >= (p?.total_job_ads || 0)) break;
  }
  if (!out.length) throw new Error('Talenteca devolvió 0 vacantes');
  return out;
}

export async function fetchDetail(id) {
  const r = await post(`/api/v1/job-ad/page-info/${id}?j_id=${id}`, {});
  const c = r?.payload?.content;
  if (!c) return null;
  return {
    id: c.id,
    active: c.is_active_and_valid !== false,
    title: c.position || c.title,
    location: c.location || '',
    city: c.location_city || '',
    regionName: c.location_region || '',
    cp: c.location_postal_code_approximate || '',
    min: c.monthly_min_salary || 0,
    max: c.monthly_max_salary || 0,
    area: c.category || '',
    level: c.desired_candidate_experience_level || '',
    pubMs: c.published_at || c.created_at || 0,
    html: c.description_as_html || '',
    summary: summarize(c.description_plain_text),
  };
}
