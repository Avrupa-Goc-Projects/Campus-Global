// write: the writer model turns the brief, the saved official source texts and the attested facts into a guide page
// (seo-engine plan 3, decision 5). It returns JSON: frontmatter fields, the Markdown body and one claim per factual
// sentence ({ sentence, sourceIndex, quote }). Figures appear in the body only as {{fact:<topic>.<key>}} tokens or the
// [[facts:<topic>]] table. Search grounding is never combined with JSON mode: this step has no tools; the sources are
// in the prompt. The answer goes through the deterministic checks; a failure sends the messages back once, then stops.
// Engine-quality pass: the writer works from the outline of the outline step (reader needs of the page type, the
// competitor's headings to cover, the site's own data to add), from two of the site's best pages as style
// references, with the correct Turkish spelling of the keyword; the facts file keeps only the facts the page uses.
// Engine v2: the prompt starts with a stable prefix (system rules, two style references from committed Claude-written
// guide pages, the link list) so retries and corrections reuse the implicit cache; then the page and its outline; then
// only the passages of each source around its attested quotes (about +-1,500 characters), never whole sources. A draft
// that fails a check goes back section by section (scripts/engine/corrections.mjs), at most two rounds.
import { existsSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { FACTS_DIR } from '../../src/lib/facts-data.mjs';
import { checkDraft } from './checks.mjs';
import { MAX_ROUNDS, correctRound, pruneOrphanClaims, splitSections } from './corrections.mjs';
import { THINKING } from './models.mjs';
import { writeStep } from './runs.mjs';
import { assertEnabled } from './settings.mjs';
import { ModelOutputError } from './gemini.mjs';
import { StepStop, normalizeText, writeJson } from './util.mjs';

const MAX_LINK_CANDIDATES = 25;
/** Depth (engine v2, round 2): every H2 section gets at least this many words, or one expand round. */
export const SECTION_MIN_WORDS = 120;
/** The hard floor of a body: a draft still below it after the expand round is refused. */
export const MIN_BODY_WORDS = 800;

const countWords = (s) => (String(s ?? '').replace(/\{\{fact:[^}]+\}\}/g, ' x ').replace(/\]\([^)]*\)/g, ']').match(/[\p{L}\p{N}]+/gu) ?? []).length;

/**
 * Depth problems of an answer, one per short H2 section (`{ code: 'depth', section, message }`). When no section is
 * short but the body is under the floor, the shortest sections are asked to grow until the floor would be met.
 */
export function depthErrors(answer, { sectionMin = SECTION_MIN_WORDS, bodyMin = MIN_BODY_WORDS } = {}) {
  const sections = splitSections(answer.body).filter((s) => s.index > 0);
  const words = sections.map((s) => ({ index: s.index, words: countWords(s.text.replace(/^##[^\n]*\n/, '')) }));
  const total = countWords(answer.body);
  let short = words.filter((w) => w.words < sectionMin);
  if (!short.length && total < bodyMin) {
    let missing = bodyMin - total;
    short = [];
    for (const w of [...words].sort((a, b) => a.words - b.words)) {
      if (missing <= 0) break;
      short.push(w);
      missing -= Math.max(sectionMin, 1);
    }
  }
  return short.map((w) => ({
    code: 'depth',
    section: w.index,
    message: `this section has ${w.words} words (the body has ${total}; target at least ${sectionMin} per section and ${bodyMin + 100} in all). Expand it with what the source passages say about this heading (a claim for each new fact sentence) and with connective sentences that tell the reader what it means for them; if the sources hold nothing more, add one sentence that sends the reader to the official body. Never invent a fact.`,
  }));
}

/** A full draft is asked for once (one retry only for an answer that is not valid JSON); then section corrections. */
export const WRITE_ATTEMPTS = 2;
/** Characters of source text kept on each side of an attested quote. */
export const PASSAGE_RADIUS = 1_500;
/** A source without any attested fact contributes its first characters only. */
const HEAD_CHARS = 2_500;
const MAX_SOURCE_PASSAGE_CHARS = 9_000;
const TOPIC = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The facts file for the page: one item per kept research fact, with the source's name and URL. Null when there is no fact. */
export function buildFactsFile({ brief, research, today, keep = null }) {
  const items = (research.facts ?? []).filter((f) => !keep || keep.has(f.key)).map((f) => {
    const src = research.sources.find((s) => s.index === f.sourceIndex);
    const item = { key: f.key, label: f.label, value: f.value };
    if (typeof f.amount === 'number') item.amount = f.amount;
    if (f.unit) item.unit = f.unit;
    if (f.validFrom) item.validFrom = f.validFrom;
    // A derived fact (engine v2) names its formula as the source and links the source of its first input.
    item.sourceName = f.derived ? `Hesaplama: ${f.derived.display}` : src.name;
    item.sourceUrl = src.url;
    item.quote = f.quote;
    item.checked = today;
    return item;
  });
  if (items.length === 0) return null;
  return { topic: brief.slug, title: `${brief.primary.charAt(0).toLocaleUpperCase('tr')}${brief.primary.slice(1)}: resmî rakamlar`, changedAt: today, items };
}

/** Pages the writer may link to: the site's own data of the outline, same country first, then the family and its hubs, never the page itself. */
export function linkCandidates({ brief, pages, limit = MAX_LINK_CANDIDATES, prefer = [] }) {
  const parts = brief.path.split('/').filter(Boolean);
  const c = brief.country;
  const sameCountry = c ? new RegExp(`^/(?:ulkeler|universite|yuksek-lisans|dil-okullari|sertifika|yaz-okulu|lise)/${c}/`) : null;
  const preferred = new Set(prefer);
  const score = (p) => {
    if (p.path === brief.path) return -1;
    if (preferred.has(p.path)) return 110;
    if (c && (p.path === `/ulkeler/${c}/` || p.path === `/universite/${c}/`)) return 100;
    if (sameCountry?.test(p.path)) return 90;
    if (p.path === `/${parts[0]}/`) return 80;
    if (c && /^\/(?:ulkeler|universite|yuksek-lisans|dil-okullari)\/[a-z-]+\//.test(p.path)) return -1; // other countries' pages are not useful links
    if (p.path.startsWith(`/${parts[0]}/`)) return 70;
    if (['/rehber/', '/ulkeler/', '/sinavlar/', '/universite/'].includes(p.path)) return 60;
    if (p.path.startsWith('/rehber/') || p.path.startsWith('/sinavlar/')) return 50;
    return -1;
  };
  return pages
    .map((p) => ({ ...p, score: score(p) }))
    .filter((p) => p.score >= 0)
    .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
    .slice(0, limit)
    .map(({ path, title, headTerm }) => ({ path, title: String(title ?? '').replace(/\s*\|\s*Campus Global\s*$/, ''), headTerm: headTerm ?? null }));
}

/** Map<path, { title, headTerm }> of the pages, for the link checks. */
export const linkInfoOf = (pages) => new Map((pages ?? []).map((p) => [p.path, { title: p.title, headTerm: p.headTerm }]));

/**
 * Two committed, Claude-written guide pages per page type (guide waves 1 and 2, plan 2 fact pages): the writer imitates
 * their tone and paragraphs, never their content. None of them is an engine page (no "engine-review" data gap).
 */
export const STYLE_REFERENCES = {
  fresh: ['src/content/pages/pillars/ingiltere-asgari-ucret.md', 'src/content/pages/rehber/master-ne-demek.md'],
  'city-guide': ['src/content/pages/rehber/londra-sehir-rehberi.md', 'src/content/pages/rehber/dublin-sehir-rehberi.md'],
  'country-guide': ['src/content/pages/rehber/irlanda-ulke-rehberi.md', 'src/content/pages/rehber/londra-sehir-rehberi.md'],
  'university-profile': ['src/content/pages/uni/almanya-munih-teknik-universitesi.md', 'src/content/pages/uni/almanya-aachen-teknik-universitesi.md'],
  program: ['src/content/pages/rehber/master-ne-demek.md', 'src/content/pages/rehber/gpa-nedir.md'],
  exam: ['src/content/pages/rehber/gpa-nedir.md', 'src/content/pages/rehber/transkript-nedir.md'],
};
const MAX_STYLE_CHARS = 6_000;

/** Bodies of the style references (frontmatter, the dated banner and FAQ blocks removed), cut at a paragraph end. */
export function styleReferences(root, type) {
  return (STYLE_REFERENCES[type] ?? STYLE_REFERENCES.fresh)
    .filter((rel) => existsSync(join(root, rel)))
    .map((rel) => {
      const raw = readFileSync(join(root, rel), 'utf8');
      if (/engine-review/.test(raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '')) return null;
      const text = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').replace(/^>\s*Son kontrol.*$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
      const cut = text.length > MAX_STYLE_CHARS ? text.slice(0, text.lastIndexOf('\n\n', MAX_STYLE_CHARS)) : text;
      return { file: rel, text: cut };
    })
    .filter(Boolean);
}

/**
 * The passages of one source the writer needs: windows of PASSAGE_RADIUS characters around each attested quote,
 * merged where they overlap, in source order. A source with no attested quote gives its first HEAD_CHARS characters.
 * Windows are cut from the original text when the quote can be found there (line breaks of tables survive), else from
 * the normalised text.
 */
export function sourcePassages(text, quotes, { radius = PASSAGE_RADIUS, max = MAX_SOURCE_PASSAGE_CHARS } = {}) {
  const raw = String(text ?? '');
  const spans = [];
  let base = raw;
  for (const q of quotes) {
    const words = normalizeText(q).split(' ').filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length) continue;
    const m = new RegExp(words.join('[\\s\\u00ad\\u200b-\\u200d\\u2060\\ufeff]+')).exec(raw);
    if (m) spans.push([m.index, m.index + m[0].length]);
    else {
      const n = normalizeText(raw);
      const at = n.indexOf(normalizeText(q));
      if (at !== -1) {
        base = n;
        spans.length = 0;
        break;
      }
    }
  }
  if (base !== raw) {
    for (const q of quotes) {
      const at = base.indexOf(normalizeText(q));
      if (at !== -1) spans.push([at, at + normalizeText(q).length]);
    }
  }
  if (!spans.length) return base.length > HEAD_CHARS ? `${base.slice(0, base.lastIndexOf(' ', HEAD_CHARS))} [...]` : base;
  const windows = spans.map(([a, b]) => [Math.max(0, a - radius), Math.min(base.length, b + radius)]).sort((x, y) => x[0] - y[0]);
  const merged = [];
  for (const w of windows) {
    const last = merged.at(-1);
    if (last && w[0] <= last[1]) last[1] = Math.max(last[1], w[1]);
    else merged.push([...w]);
  }
  let out = merged.map(([a, b]) => `${a > 0 ? '[...] ' : ''}${base.slice(a, b).trim()}${b < base.length ? ' [...]' : ''}`).join('\n');
  if (out.length > max) out = `${out.slice(0, out.lastIndexOf(' ', max))} [...]`;
  return out;
}

export const WRITER_SYSTEM = `Sen yurtdışında eğitim üzerine yazan bir Türkçe editörsün. Okurun Türkiye’de yaşayan, yurtdışında okumayı düşünen öğrenciler ve velileri. Metni okuyucuya "sen" diye hitap ederek, iyi bir editörün yayımlayacağı doğal Türkçeyle yazarsın.
Yazım kuralları:
- İlk paragraf sayfanın sorusunu doğrudan yanıtlar; okur yalnızca onu okusa bile cevabı almış olur.
- Paragraflar üç ile beş cümleden oluşur ve cümleler birbirine bağlanır (neden, sonuç, karşılaştırma, okur için anlamı). Her bilgiyi ayrı bir tek cümlelik paragraf yapma; bilgi listesini düzyazı gibi giydirme. Tek cümlelik paragraf ancak bilerek öne çıkarılan bir uyarı için olur.
- Anahtar kelimeyi doğru Türkçe yazımıyla yaz (özel adlar büyük harfle, ekler kesme işaretiyle: "Fransa’da"); aramada yazıldığı biçimi ("fransa da") metne taşıma.
- Yalnızca okura yarayan bilgiyi yaz: başka bölgelerin istisnaları, işverene yönelik cezalar, okurla ilgisi olmayan teknik referans tutarları sayfaya girmez.
- Yalnızca sana verilen resmî kaynak metinlerinde yazan bilgiyi söylersin. Kaynakta olmayan kural, rakam, tarih, süre, yaş, koşul ya da istisna yazma; emin olmadığın şeyi okuyucuyu resmî sayfaya yönlendirerek geç. Stil örneklerindeki bilgileri ve rakamları kullanma; onlardan yalnızca üslubu al.
- Rakamlar yalnızca verilen {{fact:konu.anahtar}} işaretleriyle yazılır (işaret birimiyle birlikte basılır: "13,90 euro"). Başka yerde rakam, para birimi, yüzde, süre ya da yaş yazma. Tüm tabloyu göstermek için tek başına bir paragraf olarak [[facts:konu]] yazabilirsin.
- Bir işaretin etiketini cümleye kopyalama ("azami yıllık çalışma süresi {{fact:...}} ile sınırlandırılmıştır" değil, "Öğrenci olarak yılda en fazla {{fact:...}} çalışabilirsin"). Bir rakamın gün, ay, saat gibi birimi işaretin içindedir; yanına ayrıca rakam yazma.
- Süre, saat, gün, ay, yaş, yüzde ve para içeren her ifade (ör. "35 saat", "3 ay") bir {{fact:...}} işaretinden gelmeli; uygun işaret yoksa o bilgiyi hiç yazma. Yazıyla sayı da yazma ("on sekiz yaş", "otuz beş saat").
- Kesin vaat yok: vize, kabul, burs ya da iş garantisi verme; "mutlaka", "kesinlikle alırsın" gibi ifadeler kullanma. Kuralların son sözünün ilgili resmî kurumda olduğunu belirt.
- Şirket adı yok: "Campus Global" ya da başka bir şirket adı yazma, şirketin ne yaptığını ya da yapmadığını anlatma. Sitenin kendi sayfalarından "sayfamızda", "topladık" diye söz edebilirsin.
- Rakip sayfanın metnini görmüyorsun ve kopyalamazsın; yalnızca hangi konuları kapsadığını biliyorsun.
- Uzun tire (U+2014) kullanma; virgül, iki nokta, parantez ya da kısa çizgi kullan. Kesme işareti olarak ’ (U+2019) kullan.
- Tarih notu ("son kontrol ...") yazma; sistem ekler.
İç bağlantılar:
- Gövdede 2 ile 4 farklı iç bağlantı ver; yalnızca "İç bağlantı adayları" listesindeki yolları kullan, [bağlantı metni](/yol/) biçiminde, sondaki eğik çizgiyle.
- Her bağlantı, konusu o sayfa olan bir cümlede durur ve bağlantılı sayfanın konusu cümlenin kendi kelimelerinde de geçer (ör. "Vize başvurusunda istenen belgeleri [Amerika öğrenci vizesi](/ulkeler/amerika/vize/) sayfasında topladık."). Denetim bunu mekanik olarak ölçer: bağlantı metninin dışında kalan kelimelerden en az biri, bağlantılı sayfanın başlığındaki bir kelimeyle (sayfanın kendi anahtar kelimesi ve ülke adı sayılmaz) aynı kökten olmalı. Konusu uymayan aday sayfaya bağlantı verme; iki uygun bağlantı yeter. Alakasız bir cümleye bağlantı iliştirme; bağlantı metni olarak sayfanın başlığını (ör. "İrlanda Work & Study") aynen kopyalama, cümlenin içinden iki-dört kelimelik doğal bir ifade seç; "ayrıntılar için bak" cümlelerini art arda dizme.
- Dış bağlantı yalnızca verilen kaynak adreslerine olabilir.
Biçim kuralları:
- Gövde Markdown: ana hatlardaki bölümler H2 olarak (okuyucunun sorduğu sorular biçiminde), paragraflar, gerektiğinde kısa listeler ya da küçük bir tablo; gövdede H1 yok, ham HTML yok.
- Gövde yaklaşık 900 ile 1.400 kelime olsun; kaynaklar bunu desteklemiyorsa daha kısa yaz, doldurma.
İddia kayıtları (claims):
- Gövdedeki kural, rakam, tarih, süre, yaş, son tarih, koşul ya da yükümlülük belirten HER cümle için bir kayıt ver: { "sentence": gövdedeki cümlenin harfi harfine kopyası (işaretler ve bağlantı biçimiyle birlikte), "sourceIndex": kaynak numarası, "quote": o kaynak metinden birebir kopyalanmış, bu cümleyi destekleyen cümle (kaynağın kendi dilinde) }.
- "quote" kaynak metinde aynen bulunmalı; çeviri, özet ya da düzeltme yazma. Bir cümleyi destekleyen alıntı yoksa o cümleyi yazma.
- Kaydı olmayan kural/rakam/tarih cümlesi reddedilir. Yalnızca kendi sayfalarımıza yönlendiren, kural ya da rakam söylemeyen cümle kayıt istemez.
- Denetim kaydı mekanik olarak arar; şunlardan birini taşıyan HER cümle kayıt ister: rakam işareti ya da rakam; ay adı; zorunlu, şart, yasak, izin, muaf, hak, gerekir, -malı/-meli; en az, en fazla, en geç, azami, sınır, kota; son başvuru, son tarih; "en" ile kurulan üstünlük ("en iyi"); sıralama ve övgü kelimeleri (prestijli, lider, önde gelen, ünlü, dünyanın, binlerce, çoğu); yazıyla sayı (iki, üç, on, yüz, bin, ikinci); bir kurum adıyla bilgi veren fiil ("Üniversite ... sunar", "... bir devlet üniversitesidir").
- Ücret, maliyet, harç, burs, vergi, süre, tarih, aylık, yıllık, asgari ücret gibi kelimeler tek başına kayıt istemez; aynı cümlede bir şey ileri süren bir fiil varsa ister (alınır/alınmaz, ödenir, yoktur, ücretsiz, artar, yükselir, düşer, belirlenir, uygulanır, geçerlidir, sürer, başlar, biter, yüksek, düşük, pahalı, ucuz). Bu yüzden okuru yönlendiren bağlayıcı cümleler ("net kazancın kesintilere göre değişir", "bütçeni bu tutarla birlikte düşün") serbesttir; bilgi veren cümle ise kaynaktan birebir alıntı ister, alıntı yoksa yazılmaz.
- Sayfayı bilgi listesine çevirme: her bölümde kayıtlı bilgi cümlelerini, okura ne anlama geldiğini anlatan bağlayıcı cümlelerle birleştir.
- factKeys: rakam tablosunda okura gösterilecek işaret anahtarları (yalnızca okura yarayanlar; gövdede kullandıkların tabloya kendiliğinden girer).`;

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    h1: { type: 'string' },
    lead: { type: 'string' },
    cardTitle: { type: 'string' },
    cardText: { type: 'string' },
    pill: { type: 'string' },
    related: { type: 'array', items: { type: 'string' } },
    body: { type: 'string' },
    factKeys: { type: 'array', items: { type: 'string' } },
    claims: {
      type: 'array',
      items: {
        type: 'object',
        properties: { sentence: { type: 'string' }, sourceIndex: { type: 'integer' }, quote: { type: 'string' } },
        required: ['sentence', 'sourceIndex', 'quote'],
        additionalProperties: false,
      },
    },
  },
  required: ['title', 'description', 'h1', 'lead', 'cardTitle', 'cardText', 'pill', 'related', 'body', 'factKeys', 'claims'],
  additionalProperties: false,
};

/** The stable start of every writer prompt of a run: style references and the link list (same bytes on each call). */
export function stablePrefix({ styles, links }) {
  const lines = [];
  if (styles?.length) {
    lines.push('Stil örnekleri: sitenin en iyi sayfalarından. Üslubu, paragraf uzunluğunu ve bağlantıların cümleye nasıl yerleştiğini örnek al; içeriklerini, rakamlarını ve cümlelerini kullanma.');
    styles.forEach((st, i) => lines.push(`\n--- Stil örneği ${i + 1} ---\n${st.text}\n--- son ---`));
  }
  lines.push('\nİç bağlantı adayları (yol: başlık):');
  for (const l of links) lines.push(`- ${l.path} : ${l.title}`);
  return lines.join('\n');
}

/** Page facts for the writer: the fact tokens with their values and sources, and the source passages. */
export function factsAndPassages({ research, factsFile, sourceTexts }) {
  const lines = [];
  if (factsFile) {
    lines.push('\nRakam işaretleri (bu rakamları yalnızca bu işaretlerle yaz; okura yaramayanları kullanma):');
    for (const it of factsFile.items) {
      const f = research.facts.find((x) => x.key === it.key);
      const how = f?.derived ? ` | hesaplama: ${f.derived.display} (bu rakamı yazarken "yaklaşık" de ve hesabın girdilerini de işaretleriyle an)` : ` | kaynak [${f?.sourceIndex}]`;
      lines.push(`- {{fact:${factsFile.topic}.${it.key}}} = ${it.value} | ${it.label}${it.validFrom ? ` | ${it.validFrom}` : ''}${how}`);
    }
    lines.push(`Tablo işareti: [[facts:${factsFile.topic}]] (tek başına bir paragraf; tabloda yalnızca gövdede kullandığın ve factKeys'e yazdığın rakamlar görünür).`);
  } else {
    lines.push('\nBu sayfa için rakam işareti yok: gövdede hiç rakam, para birimi ya da yüzde yazma. factKeys boş liste.');
  }
  lines.push('\nResmî kaynaklardan alıntı çevreleri (kaynağın tamamı değil; yalnızca bu metinlerde yazanı söyle ve alıntıları buradan birebir kopyala):');
  for (const s of research.sources) {
    const quotes = research.facts.filter((f) => f.sourceIndex === s.index && !f.derived).map((f) => f.quote);
    lines.push(`\n### Kaynak [${s.index}] ${s.name} (${s.url})\n${sourcePassages(sourceTexts[s.index] ?? '', quotes)}`);
  }
  return lines.join('\n');
}

/** The page part of the writer prompt: date, page, keyword, limits, outline. */
function pagePrompt({ brief, today, outline }) {
  const lines = [];
  const kw = brief.display ?? brief.primary;
  lines.push(`\nBugünün tarihi: ${today}.`);
  lines.push(`Sayfa: ${brief.path} (tür: ${brief.type}). Okur: ${brief.audience ?? 'Türkiye’de yaşayan öğrenciler ve velileri'}.`);
  lines.push(`Ana anahtar kelime: "${kw}" (aramada "${brief.primary}" diye yazılıyor; sayfada her zaman "${kw}" yazımını kullan). Başlıkta (title), H1'de ve meta açıklamada (description) aynen ya da çekimli biçimde geçmeli.${brief.year ? ` Başlık ve H1 ayrıca ${today.slice(0, 4)} yılını içermeli.` : ''}`);
  if (brief.searchForms?.length) lines.push(`Metinde hiç geçmeyecek arama yazımları: ${brief.searchForms.map((f) => `"${f}"`).join(', ')}.`);
  lines.push(`Başlık (title) en fazla 60 karakter olmalı ve " | Campus Global" ile bitmeli. description 70 ile 155 karakter. h1 10 ile 90 karakter ve çift tırnak içermemeli. lead en fazla 220 karakter. cardTitle en fazla 40, cardText en fazla 80 karakter. pill kısa bir etiket (ör. "Rehber · Çalışma"). related: iç bağlantı adaylarından en fazla 4 yol.`);
  if (brief.secondaries?.length) lines.push(`İkincil sorgular (H2 başlıklarında ve metinde yanıtla, yalnızca kaynaklar destekliyorsa; doğru yazımla): ${brief.secondaries.map((s) => s.kw).join('; ')}.`);
  if (outline) {
    lines.push(`\nAna hatlar (bu sırayla yaz):\nSayfanın farkı: ${outline.angle}\nİlk paragraf: ${outline.firstParagraph}`);
    outline.sections.forEach((s, i) => {
      const own = (s.ownData ?? []).map((id) => outline.own?.find((o) => o.id === id)).filter(Boolean);
      lines.push(`${i + 1}. ## ${s.heading}\n   Okur burada şunu öğrenir: ${s.needs}${own.length ? `\n   Sitenin kendi verisi: ${own.map((o) => `${o.label}${o.path ? ` (${o.path})` : ''}`).join('; ')}` : ''}`);
    });
    if (outline.extras?.length) lines.push(`Rakipte olmayan, sayfada mutlaka yer alacak şeyler: ${outline.extras.map((e) => e.what).join('; ')}.`);
    lines.push(`Rakip sayfanın başlıkları (hepsini okur için daha iyi kapsa, metnini görmüyorsun): ${outline.competitor.headings.map((h) => h.text).join(' / ')}.`);
    lines.push(`Derinlik: her H2 bölümü en az ${SECTION_MIN_WORDS} kelime, gövde en az ${MIN_BODY_WORDS + 100} kelime olsun; kısa kalan bölüm bir genişletme turuna, ${MIN_BODY_WORDS} kelimenin altındaki gövde reddedilir. Derinliği kaynak alıntı çevrelerindeki bilgilerle ve okura anlamını anlatan bağlayıcı cümlelerle kur; bilgi uydurma.`);
    lines.push('Bir bölüm için kaynaklarda bilgi yoksa o bölümü kısa tut ya da okuru resmî kuruma yönlendir; bilgi uydurma.');
  }
  return lines.join('\n');
}

function userPrompt({ brief, research, factsFile, sourceTexts, links, today, outline, styles }) {
  return [stablePrefix({ styles, links }), pagePrompt({ brief, today, outline }), factsAndPassages({ research, factsFile, sourceTexts }), '\nJSON olarak yanıtla: title, description, h1, lead, cardTitle, cardText, pill, related, body, factKeys, claims.'].join('\n');
}

/** Shape problems of a writer answer that only a new answer can fix (the schema already asks for these fields). */
function shapeErrors(json) {
  const errors = [];
  for (const k of ['title', 'description', 'h1', 'lead', 'body']) if (typeof json?.[k] !== 'string' || json[k].trim() === '') errors.push(`${k} must be a non-empty string`);
  if (!Array.isArray(json?.claims)) errors.push('claims must be an array');
  return errors;
}

const describe = (e) => `${e.code}: ${e.message}`;

/** Fact keys the page shows: tokens used in the body plus the keys the writer listed for the table. */
export function usedFactKeys(body, topic, factKeys = []) {
  const used = new Set(factKeys ?? []);
  for (const m of String(body ?? '').matchAll(/\{\{fact:([a-z0-9-]+)\.([a-z0-9-]+)\}\}/g)) if (m[1] === topic) used.add(m[2]);
  return used;
}

/** Assembles the draft object that checkDraft and the later steps read; the facts file keeps only the facts the page uses. */
export function assembleDraft({ brief, answer, factsFile, outline = null }) {
  const secondary = (brief.secondaries ?? []).map((s) => s.kw).slice(0, 8);
  let facts = factsFile;
  if (factsFile) {
    const keep = usedFactKeys(answer.body, factsFile.topic, answer.factKeys);
    const items = factsFile.items.filter((i) => keep.has(i.key));
    facts = items.length ? { ...factsFile, items } : null;
  }
  return {
    runId: brief.runId,
    path: brief.path,
    topic: brief.slug,
    frontmatter: {
      title: answer.title,
      description: answer.description,
      h1: answer.h1,
      lead: answer.lead,
      cardTitle: answer.cardTitle,
      cardText: answer.cardText,
      pill: answer.pill,
      related: answer.related,
      headTerm: brief.primary,
      supportingTerms: secondary,
      ...(outline?.videos?.length ? { videos: outline.videos } : {}),
    },
    body: answer.body.replace(/\s+$/, '\n'),
    claims: answer.claims,
    facts,
    factsDropped: factsFile ? factsFile.items.filter((i) => !(facts?.items ?? []).includes(i)).map((i) => i.key) : [],
  };
}

/**
 * Everything a writer call of this run needs, built the same way by the write step and by the verify step's
 * corrections: the full facts file, the saved source texts, the style references, the first prompt, the deterministic
 * check of an answer and the correction context (same system text and stable prefix as the first prompt).
 */
export function writerContextFor({ brief, research, outline = null, root, pages, routes, today, paths, competitorText = '', alias }) {
  const factsFile = buildFactsFile({ brief, research, today });
  const sourceTexts = Object.fromEntries(research.sources.map((s) => [s.index, readFileSync(paths.source(s.index), 'utf8')]));
  const prefer = (outline?.own ?? []).filter((o) => o.path && routes.has(o.path)).map((o) => o.path);
  const links = linkCandidates({ brief, pages, prefer });
  const linkInfo = linkInfoOf(pages);
  const styles = styleReferences(root, brief.type);
  const prompt = userPrompt({ brief, research, factsFile, sourceTexts, links, today, outline, styles });
  const check = (answer) => checkDraft({ draft: assembleDraft({ brief, answer, factsFile, outline }), brief, sourceTexts, routes, today, linkInfo, competitorText });
  const ctx = {
    alias,
    system: WRITER_SYSTEM,
    prefix: stablePrefix({ styles, links }),
    context: `${pagePrompt({ brief, today, outline })}\n${factsAndPassages({ research, factsFile, sourceTexts })}`,
    step: 'write-correction',
  };
  return { factsFile, sourceTexts, styles, links, linkInfo, prompt, check, ctx };
}

/**
 * Corrects an answer section by section until the checks pass, at most MAX_ROUNDS rounds. Returns
 * `{ answer, check, rounds: [{ asked, errors }], costUsd, usage }`; throws ModelOutputError (with the last answer) when
 * the checks still fail after the last round.
 */
export async function correctUntilClean({ answer, check, ctx, step = 'write', maxRounds = MAX_ROUNDS }) {
  let current = pruneOrphanClaims(answer).answer;
  let result = check(current);
  const rounds = [];
  let costUsd = 0;
  const usage = { promptTokens: 0, outputTokens: 0, thoughtsTokens: 0, toolUseTokens: 0 };
  for (let round = 1; result.errors.length && round <= maxRounds; round++) {
    const r = await correctRound({ answer: current, errors: result.errors, ctx, last: round === maxRounds });
    costUsd += r.costUsd ?? 0;
    for (const k of Object.keys(usage)) usage[k] += r.usage?.[k] ?? 0;
    rounds.push({ round, asked: r.asked, errors: result.errors.map((e) => `${e.code}: ${e.message}`) });
    current = pruneOrphanClaims(r.answer).answer;
    result = check(current);
  }
  if (result.errors.length) {
    const e = new ModelOutputError(step, result.errors.map((x) => `${x.code}: ${x.message}`), JSON.stringify(current), maxRounds + 1);
    e.rounds = rounds;
    e.costUsd = costUsd;
    throw e;
  }
  return { answer: current, check: result, rounds, costUsd, usage };
}

/** Runs the step and writes draft.json. Throws a ModelOutputError (the checks still fail after the corrections) or a StepStop. */
export async function runWrite({ brief, research, outline = null, settings, paths, client, root, pages, routes, today, competitorText = '', depth = { sectionMin: SECTION_MIN_WORDS, bodyMin: MIN_BODY_WORDS } }) {
  assertEnabled(settings);
  const started = Date.now();
  if (!TOPIC.test(brief.slug)) throw new StepStop('write', `the fact topic "${brief.slug}" is not a valid slug`);
  if (existsSync(join(root, FACTS_DIR, `${brief.slug}.json`))) throw new StepStop('write', `the fact topic "${brief.slug}" already exists in ${FACTS_DIR}; the engine never edits an existing topic`);
  const { factsFile, styles, prompt, check, ctx: base } = writerContextFor({ brief, research, outline, root, pages, routes, today, paths, competitorText, alias: settings.models.writer });
  const ctx = { ...base, client };

  // A rejected answer of an earlier invocation of this run is corrected instead of written again from scratch.
  const rejectedFile = join(paths.dir, 'draft-rejected.json');
  let seed = null;
  if (existsSync(rejectedFile)) {
    const r = JSON.parse(readFileSync(rejectedFile, 'utf8'));
    try {
      seed = { answer: JSON.parse(r.lastText), errors: r.errors ?? [] };
    } catch {
      seed = null;
    }
  }

  let first = null;
  let answer;
  if (seed) answer = seed.answer;
  else {
    first = await client.generateJson({
      step: 'write',
      alias: settings.models.writer,
      system: WRITER_SYSTEM,
      prompt,
      schema: SCHEMA,
      maxOutputTokens: 64_000, // thinking counts against this limit: at "high" Flash thought 30.7k tokens and was cut off at 32k
      attempts: WRITE_ATTEMPTS,
      thinking: THINKING.write,
      validate: shapeErrors,
    });
    answer = first.json;
  }
  let corrected;
  let expand = null;
  try {
    corrected = await correctUntilClean({ answer, check, ctx });
    // Depth (engine v2, round 2): one expand round for short sections, then the checks again, then the hard floor.
    const short = depthErrors(corrected.answer, depth);
    if (short.length) {
      const grown = await correctRound({ answer: corrected.answer, errors: short, ctx: { ...ctx, step: 'write-expand' } });
      expand = { asked: grown.asked, costUsd: grown.costUsd, usage: grown.usage };
      const again = await correctUntilClean({ answer: grown.answer, check, ctx });
      for (const k of Object.keys(corrected.usage)) corrected.usage[k] += (grown.usage?.[k] ?? 0) + (again.usage?.[k] ?? 0);
      corrected = { ...again, rounds: [...corrected.rounds, { round: 'expand', asked: grown.asked, errors: short.map((d) => `${d.code}: section ${d.section}`) }, ...again.rounds], costUsd: corrected.costUsd + (grown.costUsd ?? 0) + again.costUsd, usage: corrected.usage };
    }
    const words = countWords(corrected.answer.body);
    if (words < depth.bodyMin) {
      const e = new ModelOutputError('write', [`thin: the body has ${words} words after the expand round; the floor is ${depth.bodyMin}`], JSON.stringify(corrected.answer), MAX_ROUNDS + 1);
      e.rounds = corrected.rounds;
      throw e;
    }
  } catch (e) {
    // Keep what the model produced and why it was refused, so a person can read it; the output itself is never patched.
    if (e.name === 'ModelOutputError') writeJson(rejectedFile, { errors: e.errors, lastText: e.lastText, rounds: e.rounds });
    throw e;
  }
  const draft = assembleDraft({ brief, answer: corrected.answer, factsFile, outline });
  const usage = { ...corrected.usage };
  for (const k of Object.keys(usage)) usage[k] += first?.usage?.[k] ?? 0;
  const out = {
    ...draft,
    warnings: corrected.check.warnings,
    styleReferences: styles.map((s) => s.file),
    resumedFromRejected: Boolean(seed),
    corrections: corrected.rounds,
    expand,
    models: { writer: settings.models.writer, writerVersion: first?.modelVersion ?? settings.models.writer },
    usage,
    costUsd: (first?.costUsd ?? 0) + corrected.costUsd,
    durationMs: Date.now() - started,
    rewrites: [],
  };
  writeStep(paths, 'draft', out);
  // The corrected answer is accepted: the rejected one is kept for the record but no longer seeds a later invocation.
  if (seed) renameSync(rejectedFile, join(paths.dir, `draft-rejected-resolved-${Date.now()}.json`));
  return out;
}
