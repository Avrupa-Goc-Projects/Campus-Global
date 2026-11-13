import test from 'node:test';
import assert from 'node:assert/strict';
import { linkContextErrors, paragraphStats, readabilityErrors, sameStem, spellingErrors } from '../engine/readability.mjs';
import { copiedRuns } from '../engine/competitor.mjs';

const BRIEF = { primary: 'fransa da asgari ücret', display: 'Fransa’da asgari ücret', countryName: 'Fransa', searchForms: ['fransa da asgari'], properNames: ['Fransa'] };
const LINKS = new Map([
  ['/rehber/yurtdisi-universite-basvurusu/', { title: 'Yurtdışı üniversite başvurusu: yol haritası | Campus Global', headTerm: 'yurtdışı üniversite başvurusu' }],
  ['/rehber/ogrenci-vizesi-ucretleri/', { title: 'Öğrenci vize ücreti 2026: ülke ülke tutarlar | Campus Global', headTerm: 'öğrenci vize ücreti' }],
  ['/ulkeler/fransa/', { title: 'Fransa’da eğitim | Campus Global', headTerm: 'fransa eğitim' }],
]);

// Three paragraphs of the first engine sample (2026-11-11), as published.
const SAMPLE = [
  '## Fransa’da asgari ücret nedir?',
  '',
  'Fransa da asgari ücret saatlik yasal asgari tutar olup, bir çalışana bu tutarın altında maaş ödenmesi yasaktır.',
  '',
  '[Yurtdışı üniversite başvurusu: yol haritası](/rehber/yurtdisi-universite-basvurusu/) adımlarını takip edip çalışmaya başladığında, işveren sana asgari ücretin altında ödeme yaparsa {{fact:fransa-asgari-ucret.smic-penalite-employeur}} tutarında para cezası ile karşılaşabilir.',
  '',
  'Asgari ücret genel olarak reşit olan her çalışana, ücretinin şekline bakılmaksızın uygulanır.',
  '',
  'Ancak [Öğrenci vize ücreti 2026: ülke ülke tutarlar](/rehber/ogrenci-vizesi-ucretleri/) araştırmanı yaparken, on sekiz yaşından küçük kişilere indirimli bir asgari ücret verilebileceğini dikkate almalısın.',
].join('\n');

const GOOD = [
  'Fransa’da asgari ücret saat başına brüt {{fact:t.h}}. Tam zamanlı çalışan için aylık brüt tutar {{fact:t.m}} ediyor. Öğrenciler de aynı saatlik ücreti alır, ama çalışabilecekleri saat sınırlı.',
  '',
  '## Öğrenci ne kadar çalışabilir?',
  '',
  'Öğrenci oturum izni yılda belli bir saate kadar çalışmaya izin veriyor. Bu sınır hem dönem içinde hem tatilde geçerli. Vize başvurusunda ödediğin harçlar ise ayrı bir konu; öğrenci vizesi masraflarını [öğrenci vize ücretleri](/rehber/ogrenci-vizesi-ucretleri/) sayfasında topladık.',
  '',
  'Bütçeni çalışma gelirine dayandırma. Kira ve yemek giderleri şehre göre değişiyor. Okul seçimini de buna göre yap ve Fransa’da eğitim seçeneklerine [Fransa’da eğitim](/ulkeler/fransa/) sayfasından bak.',
].join('\n');

test('the first sample fails on one-sentence paragraphs, forced links, a copied title and the search spelling', () => {
  const errors = readabilityErrors({ draft: { body: SAMPLE, frontmatter: { title: 'Fransa da Asgari Ücret 2026 | Campus Global' } }, brief: BRIEF, linkInfo: LINKS });
  const codes = errors.map((e) => e.code);
  assert.ok(codes.includes('readability'), 'mostly one-sentence paragraphs');
  assert.ok(codes.includes('link-anchor'), 'the link text copies the page title');
  assert.ok(codes.includes('spelling'), '"Fransa da asgari" is the search spelling');
  assert.equal(paragraphStats(SAMPLE).paragraphs, 4);
  assert.equal(paragraphStats(SAMPLE).oneSentence, 4);
});

test('a forced link with a natural link text still fails when its sentence is about something else', () => {
  const body = 'Bu adımları takip edip [rehbere](/rehber/yurtdisi-universite-basvurusu/) uyduğunda, işveren sana asgari ücretin altında ödeme yaparsa para cezası öder.';
  const e = linkContextErrors(body, { brief: BRIEF, linkInfo: LINKS });
  assert.equal(e.length, 1);
  assert.equal(e[0].code, 'link-context');
  const own = 'Bu ücret vize harcıyla karışmasın: [öğrenci vize ücretleri](/rehber/ogrenci-vizesi-ucretleri/) ayrı bir kalem.';
  assert.equal(linkContextErrors(own, { brief: BRIEF, linkInfo: LINKS }).length, 0, 'the sentence says "vize", the target is about visa fees');
  const ownWordsOnly = 'Fransa’da asgari ücret yüksek, [buraya](/rehber/ogrenci-vizesi-ucretleri/) bak.';
  assert.equal(linkContextErrors(ownWordsOnly, { brief: BRIEF, linkInfo: LINKS }).length, 1, '"ücret" is the page’s own word and proves nothing');
  const namedAnchor = 'Fransa’da asgari ücret yüksek, [öğrenci vize ücretleri](/rehber/ogrenci-vizesi-ucretleri/) için bak.';
  assert.equal(linkContextErrors(namedAnchor, { brief: BRIEF, linkInfo: LINKS }).length, 0, 'round 2: a link text of two or more words that names the target counts');
  const oneWord = 'Fransa’da asgari ücret yüksek, [vize](/rehber/ogrenci-vizesi-ucretleri/) için bak.';
  assert.equal(linkContextErrors(oneWord, { brief: BRIEF, linkInfo: LINKS }).length, 1, 'a one-word link text does not');
  const generic = 'Lisanstan sonra seçeneklerini değerlendirirken [yurtdışında okumak için](/rehber/yurtdisi-universite-basvurusu/) bu sayfayı incele.';
  assert.equal(linkContextErrors(generic, { brief: BRIEF, linkInfo: new Map([['/rehber/yurtdisi-universite-basvurusu/', { title: 'Yurtdışında okumak için gerekenler: 5 aşama' }]]) }).length, 0, 'a three-word link text with one content word that names the target counts');
});

test('a well-written draft passes every readability check', () => {
  assert.deepEqual(readabilityErrors({ draft: { body: GOOD, frontmatter: { title: 'Fransa’da asgari ücret 2026 | Campus Global', h1: 'Fransa’da asgari ücret 2026' } }, brief: BRIEF, linkInfo: LINKS }), []);
});

test('spelling: a proper name in lower case fails, link targets and tokens do not count', () => {
  const lower = spellingErrors({ body: 'Bu sayfa fransa için yazıldı.', frontmatter: {} }, BRIEF);
  assert.equal(lower.length, 1);
  assert.match(lower[0].message, /lower case/);
  assert.deepEqual(spellingErrors({ body: 'Bak: [Fransa](/ulkeler/fransa/) ve {{fact:fransa-asgari-ucret.x}}.', frontmatter: {} }, BRIEF), []);
  assert.equal(spellingErrors({ body: 'Fransa da pahalı bir ülke.', frontmatter: {} }, BRIEF).length, 0, '"da" meaning "too" is correct Turkish');
});

test('sameStem tolerates Turkish endings; copiedRuns finds an eight-word passage', () => {
  assert.ok(sameStem('vize', 'vizesi'));
  assert.ok(sameStem('ogrenci', 'ogrencinin'));
  assert.ok(!sameStem('vize', 'video'));
  const theirs = 'Los Angeles dünyanın en büyük eğlence merkezlerinden biri olarak bilinir ve her yıl milyonlarca turist ağırlar.';
  assert.equal(copiedRuns('Şehir, dünyanın en büyük eğlence merkezlerinden biri olarak bilinir ve öğrenci çeker.', theirs).length, 2);
  assert.deepEqual(copiedRuns('Şehir büyük bir eğlence merkezi.', theirs), []);
});
