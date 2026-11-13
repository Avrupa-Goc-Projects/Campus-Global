import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseHTML } from 'linkedom';
import { auditPage, covers, fold, isSuffixChain, run, stem, tokens, windowCovers } from '../check-keywords.mjs';
import { lines } from './helpers.mjs';

const page = ({ title, h1, desc, body = '' }) =>
  `<!doctype html><html lang="tr"><head><title>${title}</title><meta name="description" content="${desc}"></head><body><h1>${h1}</h1>${body}</body></html>`;
const doc = (html) => parseHTML(html).document;

function dist(pages, targets) {
  const root = mkdtempSync(join(tmpdir(), 'cg-kw-'));
  for (const [path, html] of Object.entries(pages)) {
    const file = join(root, 'dist', path, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  const t = join(root, 'targets.json');
  writeFileSync(t, JSON.stringify({ version: 1, source: 'test', pages: targets }));
  return { dist: join(root, 'dist'), targets: t };
}

test('fold removes Turkish letters, apostrophes and dotless i', () => {
  assert.equal(fold('İtalya’da Öğrenci Vizesi'), 'italya ogrenci vizesi');
  assert.equal(fold('IELTS Sınavı'), 'ielts sinavi');
});

test('tokens drops Turkish particles', () => {
  assert.deepEqual(tokens('ingiltere de lise okumak için'), ['ingiltere', 'lise', 'okumak']);
});

test('covers tolerates suffixes and missing Turkish letters', () => {
  assert.equal(covers('italya ogrenci vizesi', 'İtalya öğrenci vizesi: evrak listesi'), true);
  assert.equal(covers('malta dil okulu fiyatları', 'Malta dil okulu fiyatları 2027'), true);
  assert.equal(covers('almanya dil okulu', 'Almanya’da dil okulları'), true);
  assert.equal(covers('ielts', 'IELTS sınav rehberi'), true);
  assert.equal(covers('ingiltere lise', 'İngilizce lise programı'), false);
  assert.equal(covers('almanya dil okulu', 'Almanca dil okulu'), false);
  assert.equal(covers('work and travel ücretleri', 'Work and Travel ücreti'), true);
  assert.equal(covers('lise', 'Lisans programları'), false);
});

test('windowCovers needs the words near each other', () => {
  const text = 'work and travel programı için ücretler her yıl değişir';
  assert.equal(windowCovers('work and travel ücretleri', text), true);
  assert.equal(windowCovers('work and travel ücretleri', `work and travel ${'x '.repeat(40)} ücretleri`), false);
});

test('auditPage reports hard gaps for a primary missing from title, h1, description', () => {
  const d = doc(page({ title: 'J-1 vizesi: DS-2019 ve SEVIS | Campus Global', h1: 'J-1 vizesi adımları', desc: 'DS-2019 formu, SEVIS ücreti ve konsolosluk görüşmesi için kısa rehber, belgeler ve sık yapılan hatalar.' }));
  const r = auditPage(d, { primary: 'j1 vizesi nedir', secondary: [], year: false }, 2026);
  assert.deepEqual(r.hard, ['primary "j1 vizesi nedir" missing in title', 'primary "j1 vizesi nedir" missing in h1', 'primary "j1 vizesi nedir" missing in description']);
});

test('auditPage accepts a covered primary and flags an unanswered secondary as soft', () => {
  const d = doc(page({
    title: 'Work and Travel fiyatları 2027 | Campus Global',
    h1: 'Work and Travel fiyatları: 2027 bütçe kalemleri',
    desc: 'Work and Travel fiyatları 2027: program ücreti, SEVIS, vize ve uçak bileti kalemleri ile toplam bütçe örneği.',
    body: '<h2>Program ücreti neleri kapsar?</h2><details><summary><span>Work and Travel kaç TL tutar?</span></summary></details>',
  }));
  const r = auditPage(d, { primary: 'work and travel fiyatları', secondary: ['work and travel kaç tl', 'work and travel taksit'], year: true }, 2026);
  assert.deepEqual(r.hard, []);
  assert.deepEqual(r.soft, ['secondary "work and travel taksit" not answered by a heading, FAQ question or nearby body text']);
});

test('auditPage requires the current or next year when the target is year driven', () => {
  const d = doc(page({ title: 'Malta dil okulu fiyatları | Campus Global', h1: 'Malta dil okulu fiyatları', desc: 'Malta dil okulu fiyatları: süre, sezon ve konaklamaya göre kalem kalem bütçe, vize ve sigorta masrafları.' }));
  const r = auditPage(d, { primary: 'malta dil okulu fiyatları', secondary: [], year: true }, 2026);
  assert.deepEqual(r.hard, ['year 2026 or 2027 missing in title and h1']);
});

test('run passes a covered page, fails a hard gap and skips an unbuilt target', () => {
  const ok = page({ title: 'Malta dil okulu | Campus Global', h1: 'Malta dil okulu rehberi', desc: 'Malta dil okulu seçenekleri, kurs türleri, konaklama ve başvuru adımları için kısa ve güncel rehber.' });
  const bad = page({ title: 'Budapeşte rehberi | Campus Global', h1: 'Budapeşte’de okumak', desc: 'Budapeşte şehir rehberi: okul seçenekleri, konaklama ve yaşam maliyeti hakkında kısa ve güncel bilgiler.' });
  const s = dist(
    { 'dil-okullari/malta': ok, 'dil-okullari/macaristan': bad },
    {
      '/dil-okullari/malta/': { primary: 'malta dil okulu', volume: 2900, secondary: [], year: false },
      '/dil-okullari/macaristan/': { primary: 'macaristan dil okulu', volume: 100, secondary: [], year: false },
      '/dil-okullari/letonya/': { primary: 'letonya ingilizce', volume: 1000, secondary: [], year: false },
    },
  );
  const r = run(s.dist, { targets: s.targets, year: 2026 });
  const out = lines(r.rep, `${r.pages} pages`);
  assert.equal(out.code, 1, out.text);
  assert.match(out.text, /FAIL \/dil-okullari\/macaristan\/: primary "macaristan dil okulu" missing in title/);
  assert.doesNotMatch(out.text, /FAIL \/dil-okullari\/malta\//);
  assert.match(out.text, /WARN \/dil-okullari\/letonya\/: target page is not in this build \(skipped\)/);
  assert.equal(r.skipped, 1);
});

test('run fails on a malformed targets file', () => {
  const s = dist({}, { 'dil-okullari/malta': { primary: '', volume: 0, secondary: [], year: false } });
  const out = lines(run(s.dist, { targets: s.targets, year: 2026 }).rep);
  assert.equal(out.code, 1);
  assert.match(out.text, /path must start and end with "\/"/);
  assert.match(out.text, /primary is empty/);
});

test('fold turns an ampersand into the word "and"', () => {
  assert.equal(fold('Work & Travel'), 'work and travel');
  assert.equal(covers('work and travel fiyatları', 'Work & Travel fiyatları 2027'), true);
});

test('run fails on a targets file that is not valid JSON instead of throwing', () => {
  const root = mkdtempSync(join(tmpdir(), 'cg-kw-'));
  const bad = join(root, 'targets.json');
  writeFileSync(bad, '{ not json');
  let r;
  assert.doesNotThrow(() => { r = run(join(root, 'dist'), { targets: bad, year: 2026 }); });
  const out = lines(r.rep);
  assert.equal(out.code, 1);
  assert.match(out.text, /FAIL .*targets\.json: targets file is not valid JSON/);
  assert.deepEqual({ pages: r.pages, hard: r.hard, soft: r.soft, skipped: r.skipped }, { pages: 0, hard: 0, soft: 0, skipped: 0 });
});

test('run falls back to the current year when the year option is not a number', () => {
  const now = new Date().getFullYear();
  const html = page({ title: `Malta dil okulu fiyatları ${now} | Campus Global`, h1: 'Malta dil okulu fiyatları', desc: 'Malta dil okulu fiyatları: süre, sezon ve konaklamaya göre kalem kalem bütçe, vize ve sigorta masrafları.' });
  const s = dist({ 'dil-okullari/malta': html }, { '/dil-okullari/malta/': { primary: 'malta dil okulu fiyatları', volume: 1, secondary: [], year: true } });
  for (const bad of ['abc', '', undefined, NaN]) {
    const out = lines(run(s.dist, { targets: s.targets, year: bad }).rep);
    assert.equal(out.code, 0, `year option ${String(bad)}: ${out.text}`);
    assert.doesNotMatch(out.text, /NaN|year .* missing/);
  }
});

test('language names, privatives and look-alike words do not count as the keyword word', () => {
  for (const [kw, text] of [
    ['italya dil okulu', 'İtalyanca dil okulu'],
    ['ispanya dil okulu', 'İspanyolca dil okulu'],
    ['fransa dil okulu', 'Fransızca dil okulu'],
    ['çin dil okulu', 'Çince dil okulu'],
    ['ab vizesi', 'ABD vizesi'],
    ['uk vizesi', 'Ukrayna vizesi'],
    ['yaz okulu', 'Yazılım okulu'],
    ['dil okulu', 'Dilekçe okulu'],
    ['ücret', 'ücretsiz'],
    ['malta', 'maltepe'],
    ['almanya dil okulu', 'Vize alma dil okulu rehberi'],
    ['bursa dil okulu', 'Burs rehberi dil okulu'],
    ['almanya dil okulu', 'Almanca dil okulu'],
    ['lise', 'Lisans programları'],
  ]) assert.equal(covers(kw, text), false, `${kw} / ${text}`);
});

test('inflected forms of the same word count', () => {
  for (const [kw, text] of [
    ['almanya dil okulu', 'Almanya’da dil okulları'],
    ['çin dil okulu', 'Çin’de dil okulu'],
    ['malta dil okulu fiyatları', 'Malta’daki dil okullarının fiyatı'],
    ['work and travel ücretleri', 'Work and Travel ücreti'],
    ['italya üniversiteleri', 'İtalya’da üniversite'],
    ['ielts sınavı', 'IELTS sınavları'],
    ['kanada vizesi', 'Kanada’nın vize kuralları'],
    ['j1 vizesi', 'J-1 vizesi'],
    ['ds2019', 'DS-2019 formu'],
    ['yurt dışı eğitim', 'Yurtdışı eğitim danışmanlığı'],
    ['yurtdışı eğitim', 'Yurt dışı eğitim'],
    ['aupair', 'Au pair programı'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
});

test('stem and isSuffixChain', () => {
  assert.equal(stem('okullari'), 'okul');
  assert.equal(stem('okulu'), 'okul');
  assert.equal(stem('malta'), 'malta');
  assert.equal(stem('bursa'), 'bursa');
  assert.equal(stem('2027'), '2027');
  assert.equal(isSuffixChain('larinda'), true);
  assert.equal(isSuffixChain('nca'), false);
  assert.equal(isSuffixChain('siz'), false);
});

test('digit tokens match exactly and the year needs digit boundaries', () => {
  assert.equal(covers('fiyat 2027', 'Fiyat 20270'), false);
  const d = doc(page({ title: 'Malta dil okulu fiyatları 120260 | Campus Global', h1: 'Malta dil okulu fiyatları', desc: 'Malta dil okulu fiyatları: süre, sezon ve konaklamaya göre kalem kalem bütçe, vize ve sigorta masrafları.' }));
  assert.deepEqual(auditPage(d, { primary: 'malta dil okulu fiyatları', secondary: [], year: true }, 2026).hard, ['year 2026 or 2027 missing in title and h1']);
});

test('an academic-year label covers its second year', () => {
  const mk = (title) => doc(page({ title, h1: 'İtalya DSU bursu başvurusu', desc: 'İtalya DSU bursu için başvuru adımları, gelir belgeleri ve bölgesel kurumların takvimi üzerine güncel rehber.' }));
  const t = { primary: 'italya dsu bursu', secondary: [], year: true };
  assert.deepEqual(auditPage(mk('İtalya DSU bursu 2026/27: başvuru | Campus Global'), t, 2027).hard, []);
  assert.deepEqual(auditPage(mk('İtalya DSU bursu 2026/27: başvuru | Campus Global'), t, 2026).hard, []);
  assert.deepEqual(auditPage(mk('İtalya DSU bursu 2025/26: başvuru | Campus Global'), t, 2027).hard, ['year 2027 or 2028 missing in title and h1']);
  assert.deepEqual(auditPage(mk('İtalya DSU bursu 12026/27: başvuru | Campus Global'), t, 2027).hard, ['year 2027 or 2028 missing in title and h1']);
});

test('the soft check reads <main> only, with spaces between elements', () => {
  const html = `<!doctype html><html lang="tr"><head><title>Work and Travel | Campus Global</title><meta name="description" content="Work and Travel programı hakkında kısa ve güncel bilgiler, başvuru adımları ve bütçe kalemleri burada."></head><body><nav><a>Work and Travel taksit seçenekleri</a></nav><main><h1>Work and Travel</h1><ul><li>Work and Travel</li><li>ücretleri</li></ul></main></body></html>`;
  const r = auditPage(doc(html), { primary: 'work and travel', secondary: ['work and travel ücretleri', 'work and travel taksit'], year: false }, 2026);
  assert.deepEqual(r.soft, ['secondary "work and travel taksit" not answered by a heading, FAQ question or nearby body text']);
});

test('run fails when the dist folder is missing', () => {
  const s = dist({}, { '/a/': { primary: 'malta dil okulu', volume: 1, secondary: [], year: false } });
  const out = lines(run(join(s.dist, 'nope'), { targets: s.targets, year: 2026 }).rep);
  assert.equal(out.code, 1);
  assert.match(out.text, /dist folder not found/);
});

test('validTargets rejects wrong types and a year inside the primary', () => {
  const s = dist({}, {
    '/a/': { primary: 'malta dil okulu fiyatları 2026', volume: 1, secondary: [], year: true },
    '/b/': { primary: 'malta dil okulu', volume: 'x', secondary: [''], year: 'true' },
  });
  const out = lines(run(s.dist, { targets: s.targets, year: 2026 }).rep);
  assert.equal(out.code, 1);
  assert.match(out.text, /\/a\/: primary must not contain a year/);
  assert.match(out.text, /\/b\/: year must be true or false/);
  assert.match(out.text, /\/b\/: volume must be a number/);
  assert.match(out.text, /\/b\/: secondary items must be non-empty strings/);
});

test('fold also treats the left single quote and the modifier letter apostrophe as apostrophes', () => {
  assert.equal(fold('Malta\u2018da Malta\u02bcda'), 'malta malta');
  assert.equal(fold('d\u2018Italia d\u02bcItalia'), 'ditalia ditalia');
});

test('a hyphen always separates words in fold, including between a letter and a digit', () => {
  assert.equal(fold('J-1'), 'j 1');
  assert.equal(fold('A-Level'), 'a level');
  assert.equal(fold('2026-2027'), '2026 2027');
});

test('--out creates a missing parent folder', () => {
  const ok = page({ title: 'Malta dil okulu | Campus Global', h1: 'Malta dil okulu rehberi', desc: 'Malta dil okulu seçenekleri, kurs türleri, konaklama ve başvuru adımları için kısa ve güncel rehber.' });
  const s = dist({ 'dil-okullari/malta': ok }, { '/dil-okullari/malta/': { primary: 'malta dil okulu', volume: 1, secondary: [], year: false } });
  const out = join(dirname(s.targets), 'reports', 'nested', 'kw.json');
  assert.equal(existsSync(dirname(out)), false);
  run(s.dist, { targets: s.targets, year: 2026, out });
  assert.equal(JSON.parse(readFileSync(out, 'utf8')).pages, 1);
});

test('dative on the page side counts, but never makes two different words equal', () => {
  for (const [kw, text] of [
    ['malta dil okulu', 'Malta’ya dil okulu'],
    ['ingiltere dil okulu', 'İngiltere’ye dil okulu'],
    ['kanada vizesi', 'Kanada’ya vize'],
    ['vize', 'vizeye başvuru'],
    ['okul', 'okula kayıt'],
    ['yurtdışı eğitim', 'Yurtdışına eğitim'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
  assert.equal(covers('bursa dil okulu', 'Burs rehberi dil okulu'), false);
  assert.equal(stem('bursa'), 'bursa');
  assert.equal(stem('maltaya'), 'maltaya');
});

test('the spacing fallback only matches whole page words', () => {
  for (const [kw, text] of [
    ['italya', 'İtalyanca'],
    ['dil okulu italya', 'Dil okulu İtalyanca'],
    ['almanya ücret', 'Almanya ücretsiz danışmanlık'],
    ['ab vizesi', 'Kab vizesi'],
    ['amerika', 'Amerikan üniversiteleri'],
    ['kanada', 'Kanadalı öğrenciler'],
  ]) assert.equal(covers(kw, text), false, `${kw} / ${text}`);
  for (const [kw, text] of [
    ['yurt dışı eğitim', 'Yurtdışı eğitim danışmanlığı'],
    ['yurtdışı eğitim', 'Yurt dışı eğitim'],
    ['yurt dışı eğitim', 'Yurtdışında eğitim'],
    ['aupair', 'Au pair programı'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
});

test('letter-digit hyphens match in both directions', () => {
  for (const [kw, text] of [
    ['j1 vizesi', 'J-1 vizesi'],
    ['ds2019', 'DS-2019 formu'],
    ['ielts 2026', 'IELTS-2026 sınav takvimi'],
    ['covid 19', 'COVID-19 kuralları'],
    ['j 1 vizesi', 'J-1 vizesi'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
  assert.equal(windowCovers('j1 vizesi nedir', 'J-1 vizesi nedir ve kimler alır'), true);
});

test('country adjectives and look-alikes do not match through the dative', () => {
  for (const [kw, text] of [
    ['alman dili', 'Almanya Dil Okulu'],
    ['alman vizesi', 'Almanya vizesi'],
    ['çek dili', 'Çekya’da dil okulu'],
    ['türk öğrenciler', 'Türkiye’de öğrenciler'],
    ['japon dili', 'Japonya Dil Okulu'],
    ['rus dili', 'Rusya Dil Okulu'],
    ['ders', 'dersane'],
    ['kim', 'kimya'],
    ['ada', 'Adana'],
    ['ab vizesi', 'ABD vizesi'],
    ['bursa dil okulu', 'Burs rehberi dil okulu'],
  ]) assert.equal(covers(kw, text), false, `${kw} / ${text}`);
});

test('case endings with and without an apostrophe', () => {
  for (const [kw, text] of [
    ['malta dil okulu', 'Malta’ya dil okulu'],
    ['malta dil okulu', 'Maltaya dil okulu'],
    ['abd vizesi', 'ABD’ye vize'],
    ['ab vizesi', 'AB’ye vize'],
    ['kanada vizesi', 'Kanada’ya vize'],
    ['vize', 'vizeye başvuru'],
    ['okul', 'okula kayıt'],
    ['yurtdışı eğitim', 'Yurtdışına eğitim'],
    ['yurt dışı', 'Yurt dışındaki öğrenciler'],
    ['almanya vizesi', 'Almanya vizesinden'],
    ['dil okulu', 'Dil okuluyla'],
    ['yüksek lisansı', 'Yüksek lisans'],
    ['almanyada üniversite', 'Almanya’da üniversite'],
    ['italya üniversiteleri', 'İtalya’nın üniversitesi'],
    ['j1 vizesi', 'J\u20111 vizesi'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
});

test('fold drops the ending after an apostrophe', () => {
  assert.equal(fold('İtalya’da Öğrenci Vizesi'), 'italya ogrenci vizesi');
  assert.equal(fold('ABD’ye vize'), 'abd vize');
  assert.equal(fold('Roma Tor Vergata’nın'), 'roma tor vergata');
});

test('isSuffixChain applies the vowel rules to closing endings', () => {
  assert.equal(isSuffixChain('ya', 'malta'), true);
  assert.equal(isSuffixChain('ya', 'alman'), false);
  assert.equal(isSuffixChain('a', 'okul'), true);
  assert.equal(isSuffixChain('a', 'malta'), false);
  assert.equal(isSuffixChain('na', 'yurtdisi'), true);
  assert.equal(isSuffixChain('na', 'ada'), false);
  assert.equal(isSuffixChain('iye', 'turk'), false);
  assert.equal(isSuffixChain('a', 'burs', false), false);
});

test('keyword-side dative without an apostrophe matches the page word with one', () => {
  for (const [kw, text] of [
    ['kanadaya vize', 'Kanada’ya vize'],
    ['ingiltereye gitmek', 'İngiltere’ye gitmek'],
    ['maltaya dil okulu', 'Malta’ya dil okulu'],
    ['almanyayla ilgili', 'Almanya’yla ilgili'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
  assert.equal(covers('bursa dil okulu', 'Burs rehberi dil okulu'), false);
  assert.equal(covers('kimya', 'Kim kazanır'), false);
});

test('suffixes that break sound harmony are not inflection', () => {
  for (const [kw, text] of [
    ['malta', 'Yurtdışında yüksek lisans ne kadara mal olur? Kalemleri gör.'],
    ['malta vize', 'Vize ne kadara mal olur'],
    ['almanya dil kursu', 'Almanya dil okulu fiyatları: Bütçeyi kalem kalem kur.'],
  ]) assert.equal(covers(kw, text), false, `${kw} / ${text}`);
  for (const [kw, text] of [
    ['malta dil okulu', 'Malta’da dil okulu'],
    ['dil kursu', 'Dil kursları ve fiyatlar'],
    ['almanya vizesi', 'Almanya vize rehberi'],
    ['üniversite', 'Üniversitesi olan şehirler'],
    ['ücret', 'Ücretten muaf programlar'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
  assert.equal(stem('vizesi'), 'vize');
  assert.equal(stem('kursu'), 'kurs');
  assert.equal(stem('malta'), 'malta');
});

test('apostrophe names keep their parts; case tails are dropped', () => {
  assert.equal(covers('sant anna', 'Sant’Anna'), true);
  assert.equal(covers('dell aquila üniversitesi', "Dell'Aquila üniversitesi"), true);
  assert.equal(fold('ABD’ye vize'), 'abd vize');
  assert.equal(fold('AB’ye'), 'ab');
  assert.equal(fold('İtalya’da Öğrenci Vizesi'), 'italya ogrenci vizesi');
  assert.equal(fold('Roma Tor Vergata’nın'), 'roma tor vergata');
  assert.equal(fold('İstanbul’a'), 'istanbul');
});

test('after an apostrophe a lower-case tail is a suffix, an upper-case tail is part of the name', () => {
  for (const [kw, text] of [
    ['hamburg dil okulu', 'Hamburg’ta dil okulu'],
    ['freiburg', 'Freiburg’ta'],
    ['madrid', 'Madrid’te'],
    ['heidelberg', 'Heidelberg’te üniversite'],
    ['master', 'Master’s programı'],
    ['yks', 'YKS’siz Macaristan'],
    ['prag', 'Prag’dadır'],
    ['universitaly', 'Universitaly’ye başvuru'],
    ['sant anna', 'Sant’Anna'],
    ['dell aquila üniversitesi', "Dell'Aquila üniversitesi"],
    ['abd vizesi', 'ABD’ye vize'],
    ['malta dil okulu', 'Malta’ya dil okulu'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
  assert.equal(fold('EUR’dur'), 'eur');
  // fold keeps the particle "ve"; tokens() removes it.
  assert.equal(fold('NC’li ve NC’siz'), 'nc ve nc');
  assert.equal(fold('Türkiye’deyken'), 'turkiye');
  assert.equal(fold('Sant’Anna'), 'santanna');
  assert.equal(fold('ABD’ye vize'), 'abd vize');
  assert.equal(fold('İstanbul’a'), 'istanbul');
});

test('the separate words daki/deki in a keyword are particles', () => {
  assert.deepEqual(tokens('almanya daki üniversiteler'), ['almanya', 'universiteler']);
  for (const [kw, text] of [
    ['almanya daki üniversiteler', 'Almanya’daki üniversiteler'],
    ['italya daki en iyi üniversiteler', 'İtalya’nın en iyi üniversiteleri'],
    ['ingiltere deki üniversiteler', 'İngiltere’deki üniversiteler: giriş yolları'],
    ['almanya daki dil okulları', 'Almanya’da dil okulları'],
  ]) assert.equal(covers(kw, text), true, `${kw} / ${text}`);
  assert.equal(covers('almanya daki üniversiteler', 'Almanca üniversite hazırlığı'), false);
});

test('a FAQ number badge is not glued to the question text', () => {
  const html = `<!doctype html><html lang="tr"><head><title>Yurtdışında üniversite | Campus Global</title><meta name="description" content="Yurtdışında üniversite okumak isteyenler için ülke, başvuru yolu ve bütçe üzerine kısa ve güncel bir rehber."></head><body><main><h1>Yurtdışında üniversite</h1><details><summary><b class="faq-n" aria-hidden="true">07</b><span>Yurtdışında üniversite kazanmak tek bir sınava bağlı mı?</span><i></i></summary><div><p>Ülkeye göre değişir.</p></div></details></main></body></html>`;
  const r = auditPage(doc(html), { primary: 'yurtdışında üniversite', secondary: ['yurt dışında üniversite kazanmak'], year: false }, 2026);
  assert.deepEqual(r.soft, []);
});
