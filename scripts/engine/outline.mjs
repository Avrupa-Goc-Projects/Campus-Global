// outline: plan the page before any source is searched (engine-quality pass). The step
//   1. reads the competitor page that ranks for the topic (its URL is in the backlog) and keeps its headings;
//   2. gathers what this site has and the competitor cannot have: our pages on the same country or city (school pages
//      with their price tables among them), our facts pages, our students' videos;
//   3. asks the writer model for an outline that follows the reader needs of the page type, covers every competitor
//      heading (or says why one is skipped: an advert, a related-posts list, off topic) and adds at least one thing the
//      competitor lacks, plus the research questions the official sources must answer.
// Engine v2: the outline is structure, not prose, so it runs on the Flash-Lite model (settings.models.outline).
// The answer is checked mechanically (every competitor heading accounted for, known own-data ids only, at least one
// extra) and saved as outline.json; competitor.json and competitor.txt keep what was read.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readCompetitor } from './competitor.mjs';
import { writeStep } from './runs.mjs';
import { assertEnabled } from './settings.mjs';
import { StepStop, hasEmDash } from './util.mjs';

/** What a reader of each page type needs, in order (prospective students and parents in Türkiye). */
export const TYPE_OUTLINES = {
  fresh: [
    'İlk paragraf: güncel rakam, geçerlilik tarihi ve brüt/net farkı tek cümlede.',
    'Rakamın nasıl hesaplandığı ve ne zaman güncellendiği.',
    'Türkiye’den giden bir öğrenci için anlamı: öğrenci ne kadar çalışabilir, bu saatlerle ayda yaklaşık ne kazanılır (yalnızca kaynakta yazan saat ve tutarlarla), çalışma geliri bütçeyi karşılar mı.',
    'Yaşam maliyetiyle kıyas ve bütçe planına bağlantı.',
    'Kuralı kimin belirlediği ve nereden teyit edileceği.',
  ],
  'city-guide': [
    'İlk paragraf: şehir nerede, hangi ülkede/eyalette, öğrenciler neden seçiyor.',
    'Şehirde okumak: üniversiteler ve dil okulları; sitedeki okul sayfaları varsa onlar.',
    'Yaşam maliyeti ve konaklama (resmî istatistikle).',
    'Ulaşım, iklim, saat farkı gibi pratik bilgiler (yalnızca kaynakta yazanlar).',
    'Vize ve ülke kuralları için ülke sayfalarına yönlendirme.',
    'Öğrencilerimizin deneyimi (uygun video varsa).',
  ],
  'country-guide': [
    'İlk paragraf: sorunun doğrudan cevabı (nerede, nedir, nasıl).',
    'Öğrenci gözüyle temel bilgiler: dil, para birimi, şehirler, yaşam (kaynakta yazanlar).',
    'Orada okumak: eğitim yolları, sitedeki ilgili sayfalar.',
    'Vize ve oturum için ülke sayfalarına yönlendirme.',
    'Maliyet ve bütçe.',
    'Öğrencilerimizin deneyimi (uygun video varsa).',
  ],
  'university-profile': [
    'İlk paragraf: üniversite nerede, ne tür bir kurum, neyle tanınıyor (kaynakta yazanlar).',
    'Bölümler ve eğitim dili; İngilizce programlar.',
    'Türkiye’den başvuru şartları: diploma, dil belgesi, başvuru kanalı.',
    'Ücretler (dönem katkı payı vb.) ve şehirde yaşam maliyeti.',
    'Başvuru tarihleri.',
    'Şehir ve kampüs; sitedeki ülke ve şehir sayfaları.',
  ],
  program: [
    'İlk paragraf: terimin tanımı tek cümlede.',
    'Benzer terimlerden farkı.',
    'Hangi ülkelerde ve nasıl kullanıldığı.',
    'Türkiye’den öğrenci için anlamı: denklik, başvuru.',
  ],
  exam: [
    'İlk paragraf: sınav nedir, kim için gerekir.',
    'Bölümler ve format.',
    'Puanlar ve hangi kurumların kabul ettiği.',
    'Tarihler ve ücret (kaynakta yazanlar).',
    'Hazırlık ve sitedeki ilgili sayfalar.',
  ],
};

const MAX_OWN_PAGES = 30;

/** Video stories of src/data/videoStories.ts, read with a regex (the file is TypeScript). */
export function readVideoStories(root) {
  const file = join(root, 'src/data/videoStories.ts');
  if (!existsSync(file)) return [];
  const text = readFileSync(file, 'utf8');
  const out = [];
  for (const m of text.matchAll(/\{\s*id:\s*'([^']+)',\s*title:\s*'([^']*)',\s*line:\s*'([a-z-]+)',\s*country:\s*'([a-z-]*)'([^}]*)\}/g)) {
    const kind = /kind:\s*'([a-z]+)'/.exec(m[5])?.[1] ?? 'student';
    out.push({ id: m[1], title: m[2], line: m[3], country: m[4], kind });
  }
  return out;
}

/** Facts topics of src/content/facts (topic and title). */
export function readFactTopics(root) {
  const dir = join(root, 'src/content/facts');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      try {
        const j = JSON.parse(readFileSync(join(dir, f), 'utf8'));
        return { topic: j.topic, title: j.title };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

/**
 * What the site has for this topic, as `[{ id, kind, label, path? }]`: pages about the same country or city (school
 * pages first when the city matches), facts pages that a page links to, and videos of our students in that country.
 */
export function ownData({ brief, pages, videos = [], factTopics = [] }) {
  const items = [];
  const c = brief.country;
  const city = brief.place?.kind === 'city' ? brief.place.slug : null;
  const title = (p) => String(p.title ?? '').replace(/\s*\|\s*Campus Global\s*$/, '');
  const scored = [];
  for (const p of pages) {
    if (p.path === brief.path || p.noindex) continue;
    let score = 0;
    if (city && p.city === city) score = 100;
    else if (city && p.path.includes(`/${city}/`)) score = 95;
    else if (c && (p.country === c || new RegExp(`^/[a-z-]+/${c}/`).test(p.path))) score = p.template === 'T14' ? 40 : 60;
    else if ((brief.relatedPages ?? []).includes(p.path)) score = 80;
    if (score) scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score || a.p.path.localeCompare(b.p.path));
  for (const { p } of scored.slice(0, MAX_OWN_PAGES)) {
    const kind = p.template === 'T14' ? 'school' : 'page';
    items.push({ id: `page:${p.path}`, kind, path: p.path, label: `${title(p)}${kind === 'school' ? ' (okul sayfası: haftalık fiyat tablosu ve okulun kendi fiyat listesi)' : ''}` });
  }
  for (const f of factTopics) {
    if (!c || !f.topic.startsWith(`${c}-`)) continue;
    const page = pages.find((p) => p.path === `/ulkeler/${c}/${f.topic.slice(c.length + 1)}/`);
    if (page) items.push({ id: `facts:${f.topic}`, kind: 'facts', path: page.path, label: `${f.title} (resmî kaynaklı rakam tablosu, sayfası ${page.path})` });
  }
  for (const v of videos) {
    if (!c || v.country !== c) continue;
    items.push({ id: `video:${v.id}`, kind: 'video', label: `${v.title} (${v.kind === 'student' ? 'öğrencimizin videosu' : v.kind === 'team' ? 'ekibimizin videosu' : 'bilgi videosu'})` });
  }
  return items;
}

const OUTLINE_SYSTEM = `Sen yurtdışında eğitim üzerine yazan bir Türkçe sitenin baş editörüsün. Okur: Türkiye’de yaşayan, yurtdışında okumayı düşünen öğrenciler ve velileri.
Görevin bir sayfanın ana hatlarını çıkarmak. Kurallar:
- Sayfa, sıralamada önde olan rakip sayfanın kapsadığı her konuyu okur için daha iyi kapsar ve rakipte olmayan en az bir şey ekler (sitenin kendi verisi: okul sayfaları, rakam tabloları, öğrenci videoları; ya da resmî kaynaktan bir bilgi).
- Rakip metnini kopyalamazsın; yalnızca başlıklarına bakarak neyi kapsadığını anlarsın.
- Okurun işine yaramayan bilgi (başka bölgelerin istisnaları, işverene yönelik cezalar, okurla ilgisi olmayan teknik ayrıntılar) ana hatlara girmez.
- Başlıklar okurun sorduğu sorular gibi, kısa ve doğal Türkçe; anahtar kelimenin doğru yazımıyla.
- Uzun tire (U+2014) kullanma.`;

const SCHEMA = {
  type: 'object',
  properties: {
    angle: { type: 'string' },
    firstParagraph: { type: 'string' },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: { heading: { type: 'string' }, needs: { type: 'string' }, covers: { type: 'array', items: { type: 'integer' } }, ownData: { type: 'array', items: { type: 'string' } } },
        required: ['heading', 'needs', 'covers', 'ownData'],
        additionalProperties: false,
      },
    },
    skippedCompetitor: { type: 'array', items: { type: 'object', properties: { n: { type: 'integer' }, reason: { type: 'string' } }, required: ['n', 'reason'], additionalProperties: false } },
    extras: { type: 'array', items: { type: 'object', properties: { what: { type: 'string' }, ownData: { type: 'string' } }, required: ['what', 'ownData'], additionalProperties: false } },
    researchQuestions: { type: 'array', items: { type: 'string' } },
    videos: { type: 'array', items: { type: 'string' } },
  },
  required: ['angle', 'firstParagraph', 'sections', 'skippedCompetitor', 'extras', 'researchQuestions', 'videos'],
  additionalProperties: false,
};

/**
 * Engine v2: a smaller model often names an own-data item by its path ("/ulkeler/irlanda/") or its bare video id
 * instead of the listed id ("page:/ulkeler/irlanda/"). Such a reference is mapped to the one listed id it names; an
 * id that names nothing listed stays as it is and the validation refuses it. Mutates and returns `json`.
 */
export function normalizeOwnIds(json, own) {
  const ids = new Set(own.map((o) => o.id));
  const fix = (id) => {
    if (typeof id !== 'string' || ids.has(id)) return id;
    const hits = own.filter((o) => o.path === id || o.id.endsWith(`:${id}`));
    return hits.length === 1 ? hits[0].id : id;
  };
  for (const s of json?.sections ?? []) if (Array.isArray(s.ownData)) s.ownData = s.ownData.map(fix);
  for (const e of json?.extras ?? []) if (e.ownData) e.ownData = fix(e.ownData);
  return json;
}

/** Problems of an outline answer (empty when usable). */
export function validateOutline(json, { headings, own }) {
  const errors = [];
  const ids = new Set(own.map((o) => o.id));
  const videoIds = new Set(own.filter((o) => o.kind === 'video').map((o) => o.id.slice('video:'.length)));
  const sections = json.sections ?? [];
  if (sections.length < 4 || sections.length > 10) errors.push(`sections: give 4 to 10 sections, got ${sections.length}`);
  sections.forEach((s, i) => {
    if (!String(s.heading ?? '').trim() || s.heading.length > 90) errors.push(`sections[${i}].heading must be 1 to 90 characters`);
    for (const id of s.ownData ?? []) if (!ids.has(id)) errors.push(`sections[${i}].ownData: unknown id "${id}" (use only the ids listed under "Sitenin kendi verisi")`);
    for (const n of s.covers ?? []) if (!(n >= 1 && n <= headings.length)) errors.push(`sections[${i}].covers: ${n} is not a competitor heading number`);
  });
  const covered = new Set(sections.flatMap((s) => s.covers ?? []));
  const skipped = new Set((json.skippedCompetitor ?? []).map((s) => s.n));
  const missing = headings.map((_, i) => i + 1).filter((n) => !covered.has(n) && !skipped.has(n));
  if (missing.length) errors.push(`competitor heading(s) ${missing.join(', ')} are neither covered by a section ("covers") nor listed in skippedCompetitor with a reason`);
  const extras = json.extras ?? [];
  if (extras.length === 0) errors.push('extras: name at least one thing the competitor page lacks');
  for (const e of extras) if (e.ownData && !ids.has(e.ownData)) errors.push(`extras: unknown ownData id "${e.ownData}"`);
  if (own.length && !extras.some((e) => ids.has(e.ownData))) errors.push('extras: at least one extra must use the site’s own data (an id from "Sitenin kendi verisi")');
  const rq = json.researchQuestions ?? [];
  if (rq.length < 2 || rq.length > 8) errors.push(`researchQuestions: give 2 to 8 questions, got ${rq.length}`);
  for (const v of json.videos ?? []) if (!videoIds.has(v)) errors.push(`videos: "${v}" is not a listed video id`);
  if ((json.videos ?? []).length > 2) errors.push('videos: at most 2');
  if (hasEmDash(json)) errors.push('the answer contains the em-dash character');
  return errors;
}

function outlinePrompt({ brief, competitor, own }) {
  const lines = [];
  lines.push(`Bugünün tarihi: ${brief.date}. Araştırma soruları güncel değeri sorar; eski bir yıl adı yazma.`);
  lines.push(`Sayfa: ${brief.path} (tür: ${brief.type}). Okur: ${brief.audience}.`);
  lines.push(`Ana anahtar kelime (arama biçimi): "${brief.primary}". Doğru yazımı: "${brief.display ?? brief.primary}".`);
  if (brief.secondaries?.length) lines.push(`İkincil sorgular: ${brief.secondaries.map((s) => s.kw).join('; ')}.`);
  lines.push(`\nBu tür sayfada okurun sırasıyla ihtiyaç duyduğu şeyler:\n${(TYPE_OUTLINES[brief.type] ?? TYPE_OUTLINES.program).map((t) => `- ${t}`).join('\n')}`);
  lines.push(`\nRakip sayfa (${competitor.url}, yaklaşık ${competitor.words} kelime, başlık: "${competitor.title}"). Başlıkları, numaralı:`);
  competitor.headings.forEach((h, i) => lines.push(`${i + 1}. ${'  '.repeat(Math.max(0, h.level - 2))}H${h.level} ${h.text}`));
  lines.push('\nSitenin kendi verisi (id: açıklama). Rakipte olmayan en az bir şey buradan gelmeli:');
  if (own.length) own.forEach((o) => lines.push(`- ${o.id}: ${o.label}`));
  else lines.push('- (bu konu için sitede veri yok; rakipte olmayan şeyi resmî kaynaktan bir bilgi olarak öner)');
  lines.push(`\nJSON olarak yanıtla:
- angle: bu sayfanın rakipten farkı, tek cümle;
- firstParagraph: ilk paragrafın yanıtlayacağı soru ve vereceği bilgi, tek cümle;
- sections: 4 ile 10 bölüm; her biri { heading: H2 başlığı, needs: bu bölümde okurun öğreneceği şey, covers: kapsadığı rakip başlık numaraları, ownData: kullandığı kendi veri id'leri };
- skippedCompetitor: kapsanmayan her rakip başlık için { n, reason } (reklam, ilgili yazılar listesi, konu dışı, okura yararsız gibi);
- extras: rakipte olmayan şeyler { what, ownData: kendi veri id'si ya da resmî kaynaktan geliyorsa boş metin };
- researchQuestions: resmî kaynaklarda aranacak 2 ile 8 soru, İngilizce, somut (rakam, tarih, kural). İlk soru anahtar kelimenin kendi sorusudur ("${brief.display ?? brief.primary}" ne soruyorsa o). Konu Türkiye'deki bir kural ya da terimse (YÖK, ÖSYM, MEB, Türk üniversiteleri) sorular Türkiye'nin resmî kaynaklarını sorar ve "in Türkiye" der; konu bir ülkeye aitse o ülkenin adını taşır;
- videos: sayfaya konacak en fazla 2 video id'si (yalnızca listedeki video: id'lerinin "video:" sonrası; konuya uymuyorsa boş liste).`);
  return lines.join('\n');
}

/** Runs the step: competitor.json, competitor.txt and outline.json in the run folder. Returns the outline object. */
export async function runOutline({ brief, settings, paths, client, root, pages, fetch = globalThis.fetch }) {
  assertEnabled(settings);
  const started = Date.now();
  if (!brief.competitor?.url) throw new StepStop('outline', 'the brief names no competitor page');
  const competitor = await readCompetitor(brief.competitor.url, { fetch });
  const { text, ...publicCompetitor } = competitor;
  writeStep(paths, 'competitor', publicCompetitor);
  if (!competitor.ok) throw new StepStop('outline', `the competitor page ${brief.competitor.url} could not be read: ${competitor.error}`);
  writeFileSync(paths.competitorText, `${text}\n`);

  const own = ownData({ brief, pages, videos: readVideoStories(root), factTopics: readFactTopics(root) });
  const result = await client.generateJson({
    step: 'outline',
    alias: settings.models.outline,
    system: OUTLINE_SYSTEM,
    prompt: outlinePrompt({ brief, competitor, own }),
    schema: SCHEMA,
    maxOutputTokens: 16_000,
    validate: (json) => validateOutline(normalizeOwnIds(json, own), { headings: competitor.headings, own }),
  });
  const outline = {
    runId: brief.runId,
    competitor: { url: competitor.url, title: competitor.title, words: competitor.words, headings: competitor.headings },
    own,
    ...result.json,
    models: { outline: settings.models.outline, version: result.modelVersion },
    usage: result.usage,
    costUsd: result.costUsd,
    durationMs: Date.now() - started,
  };
  writeStep(paths, 'outline', outline);
  return outline;
}
