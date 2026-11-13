// Engine v2: the wider deterministic claim rule (superlatives and ranking words, spelled-out numbers, a named
// institution with a verb of fact). A sentence it flags needs a claim, or the writer has to remove it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { claimCoverage, claimReasons, needsClaim } from '../engine/detect.mjs';

test('superlatives and ranking words need a claim (the TUM "prestijli" case)', () => {
  const flagged = [
    'Münih Teknik Üniversitesi prestijli bir kurumdur.',
    'Okul, mühendislikte lider kabul edilir.',
    'Bu şehir öğrencilerin en sevdiği yerlerden biridir.',
    'Dünyanın sayılı teknik üniversiteleri arasında gösterilir.',
    'Her yıl binlerce öğrenci buraya gelir.',
    'Yüzlerce bölüm arasından seçim yapabilirsin.',
    'Kampüs, ülkenin önde gelen araştırma merkezlerinden biridir.',
    'Üniversite uluslararası sıralamalarda üst sıralarda yer alır.',
    'Dublin, Avrupa’nın en genç nüfuslu şehirlerinden biri.',
  ];
  for (const s of flagged) assert.equal(needsClaim(s), true, s);
});

test('spelled-out numbers need a claim, ordinals and "-lerce" forms too', () => {
  const flagged = [
    'Başvurunu on dört gün içinde tamamla.',
    'Program iki yıl sürüyor.',
    'Öğrenciler üçüncü yılda staj yapar.',
    'Kampüste otuz bölüm var.',
    'Şehirde yüz bin öğrenci yaşıyor.',
  ];
  for (const s of flagged) assert.equal(needsClaim(s), true, s);
});

test('a named institution with a verb of fact needs a claim', () => {
  const flagged = [
    'Mannheim Üniversitesi bir devlet üniversitesidir.',
    'Mannheim Üniversitesi eski bir sarayda kuruldu.',
    'Üniversite, işletme alanında İngilizce programlar sunar.',
    'DAAD bu öğrencilere destek verir.',
    'İrlanda Göçmenlik Servisi öğrencilerin çalışma koşullarını belirler.',
  ];
  for (const s of flagged) assert.equal(needsClaim(s), true, s);
});

test('the wider rule leaves plain framing, advice and pointer sentences alone', () => {
  const free = [
    'Bu sayfada başvuru adımlarını sırayla anlatıyoruz.',
    'En güncel bilgiyi kurumun kendi sayfasından kontrol et.',
    'En azından planını önceden yapmak işini kolaylaştırır.',
    'Bölümleri [Almanya’da üniversite](/universite/almanya/) sayfamızda topladık.',
    'Onlar da aynı soruyu soruyor.',
    'Bu yüzden önce okulun sayfasına bakmanı öneririz.',
    'Binanın önünde bir park var gibi yazmak yerine kaynakla konuş.',
    'Masanın altında bir şey yok.',
  ];
  for (const s of free) assert.equal(needsClaim(s), false, s);
});

test('claimReasons names why a sentence needs a claim', () => {
  assert.match(claimReasons('Okul prestijli bir kurumdur.').join(' '), /ranking/);
  assert.match(claimReasons('Program iki yıl sürüyor.').join(' '), /spelled-out number/);
  assert.match(claimReasons('Mannheim Üniversitesi bir devlet üniversitesidir.').join(' '), /institution/);
  assert.deepEqual(claimReasons('Bu sayfada adımları anlatıyoruz.'), []);
});

test('claimCoverage reports an uncovered ranking sentence and accepts it once a claim covers it', () => {
  const body = 'Mannheim Üniversitesi prestijli bir kurumdur.\n\nBu sayfada adımları anlatıyoruz.';
  assert.deepEqual(claimCoverage(body, []).uncovered, ['Mannheim Üniversitesi prestijli bir kurumdur.']);
  assert.deepEqual(claimCoverage(body, [{ sentence: 'Mannheim Üniversitesi prestijli bir kurumdur.', sourceIndex: 1, quote: 'x' }]).uncovered, []);
});

test('engine v2 round 2: a connective sentence with only amount or duration words needs no claim', () => {
  const free = [
    'Net kazanç vergi ve diğer kesintilere göre değişebilir.',
    'Yaşam maliyeti şehre göre farklılık gösterir.',
    'Bu tutar, çalışma saatlerinden hesaplanan tahmini bir brüt kazançtır.',
    'Asgari ücretle ne kadar kazanacağını aşağıdaki hesapla görebilirsin.',
    'Bütçeni planlarken kira ve ulaşım giderlerini birlikte düşün.',
  ];
  for (const s of free) assert.equal(needsClaim(s), false, s);
});

test('engine v2 round 2: an amount or duration word with a verb that states something still needs a claim', () => {
  const flagged = [
    'Almanya’da devlet üniversitelerinde öğrenim ücreti alınmaz.',
    'Asgari ücret her yıl artırılır.',
    'İrlanda asgari ücret seviyesi saatlik brüt olarak uygulanır.',
    'Bu programda öğrenim ücreti yoktur.',
    'Dönem katkı payı ve harç her dönem ödenir.',
    'Vize ücreti başvuru sırasında geçerlidir.',
  ];
  for (const s of flagged) assert.equal(needsClaim(s), true, s);
  assert.match(claimReasons('Asgari ücret her yıl artırılır.').join(' '), /verb that states something/);
});

test('engine v2 round 2: obligation, limit and deadline words stay strong on their own', () => {
  for (const s of ['Çalışma süresi sınırlıdır.', 'Öğrencilerin serbest çalışması yasaktır.', 'Son başvuru tarihini kaçırma.', 'Belgeleri eksiksiz hazırlaman gerekir.']) assert.equal(needsClaim(s), true, s);
  assert.equal(needsClaim('Asgari ücretin ne olduğunu bu sayfada anlatıyoruz.'), false, '"asgari ücret" is the topic noun, not a limit');
});
