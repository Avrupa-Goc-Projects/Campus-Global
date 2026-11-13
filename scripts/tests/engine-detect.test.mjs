import test from 'node:test';
import assert from 'node:assert/strict';
import { claimCoverage, companyMentions, figuresOutsideTokens, needsClaim, promiseSentences } from '../engine/detect.mjs';

test('needsClaim flags sentences that state a figure, date, duration, age, deadline, rule or obligation', () => {
  const flagged = [
    'Başvuru ücreti {{fact:x.fee}} olarak yazıyor.',
    'Son başvuru tarihi Mart ayının sonudur.',
    'Başvuru için pasaport gerekir.',
    'Öğrenciler yılda en fazla belirli sayıda gün çalışabilir.',
    'Sınava girmek için 18 yaşında olmalısın.',
    'Belge 1 Ocak 2027 tarihinde geçerli olacak.',
    'Staj yapmak isteğe bağlı olduğunda izin gerekmez.',
    'Kayıt işlemi zorunludur.',
    'Başvuruyu çevrimiçi yapmak zorundasın.',
    'Bu tutar 3 ay boyunca geçerli.',
  ];
  for (const s of flagged) assert.equal(needsClaim(s), true, s);
});

test('needsClaim leaves out plain framing, links and verification advice', () => {
  const free = [
    'Bu sayfada sınavın nasıl işlediğini adım adım anlatıyoruz.',
    'Aşağıdaki bölümlerde sorularını sırayla yanıtlıyoruz.',
    'Başvurmadan önce resmî sayfadan teyit etmelisin.',
    'Güncel bilgiyi kurumun kendi sayfasından kontrol et.',
    'Bütçe planı için [Almanya yaşam maliyeti](/ulkeler/almanya/yasam-maliyeti/) sayfasına da bak.',
  ];
  for (const s of free) assert.equal(needsClaim(s), false, s);
});

test('needsClaim ignores digits in link text and the word "süreç" (process), but still flags "süre" (duration)', () => {
  assert.equal(needsClaim('Buna ek olarak [Yurtdışı üniversite başvurusu: yol haritası](/rehber/x/) sayfası da süreçle ilgilidir.'), false);
  assert.equal(needsClaim('Ayrıntılar [Yurtdışında okumak için gerekenler: 5 aşama](/rehber/) makalesinde verilir.'), false);
  assert.equal(needsClaim('Çalışma süresi sınırlıdır.'), true);
  assert.equal(needsClaim('Bu 5 aşamalı bir yoldur.'), true);
});

test('figuresOutsideTokens finds digit-with-unit and currency figures but not tokens, years or link targets', () => {
  const body = [
    'Ücret {{fact:t.fee}} olarak yazıyor ve 2026 yılında geçerli.',
    'Tutar 75 euro, bir de 12,5 TL ve 3 ay sonra.',
    'Bu oran %10 ve 10% ve € 40 olarak geçiyor.',
    'Yaş sınırı 18 yaş; süre 2 hafta, 4 saat.',
    'Detay için [sayfa](/a/b-3-gun/) bağlantısına bak.',
    'Kod: ```74 euro``` inline değil ama fence değil.',
  ].join('\n\n');
  const found = figuresOutsideTokens(body).map((f) => f.text);
  assert.ok(found.includes('75 euro'));
  assert.ok(found.includes('12,5 TL'));
  assert.ok(found.includes('3 ay'));
  assert.ok(found.includes('%10'));
  assert.ok(found.includes('10%'));
  assert.ok(found.includes('€ 40'));
  assert.ok(found.includes('18 yaş'));
  assert.ok(found.includes('2 hafta'));
  assert.ok(found.includes('4 saat'));
  assert.equal(found.some((t) => /2026/.test(t)), false);
  assert.equal(found.some((t) => /3-gun|b-3/.test(t)), false);
});

test('figuresOutsideTokens accepts a body whose figures all stand in tokens and the facts block', () => {
  const body = 'Başvuru ücreti {{fact:t.fee}} ve süre {{fact:t.duration}}.\n\n[[facts:t]]\n\n## 2026 başvuru takvimi\n';
  assert.deepEqual(figuresOutsideTokens(body), []);
});

test('claimCoverage: a flagged sentence without a claim is reported, a covered one is not', () => {
  const body = 'Başvuru için pasaport gerekir. Bu sayfa kısa bir giriştir. Ücret {{fact:t.fee}} olarak yazıyor.';
  const claims = [{ sentence: 'Başvuru için pasaport gerekir.', sourceIndex: 0, quote: 'Ein gültiger Reisepass ist erforderlich.' }];
  const r = claimCoverage(body, claims);
  assert.deepEqual(r.uncovered, ['Ücret {{fact:t.fee}} olarak yazıyor.']);
  assert.deepEqual(r.orphanClaims, []);
});

test('claimCoverage matches through markdown, apostrophe and case differences', () => {
  const body = 'Almanya’da **pasaport** gerekir, bak [vize](/a/b/) sayfasına.';
  const claims = [{ sentence: "almanya'da pasaport gerekir, bak vize sayfasına.", sourceIndex: 0, quote: 'x'.repeat(14) }];
  const r = claimCoverage(body, claims);
  assert.deepEqual(r.uncovered, []);
});

test('claimCoverage reports claims that match no sentence of the body', () => {
  const body = 'Başvuru için pasaport gerekir.';
  const claims = [
    { sentence: 'Başvuru için pasaport gerekir.', sourceIndex: 0, quote: 'x'.repeat(14) },
    { sentence: 'Bu cümle metinde hiç yok ve uydurma.', sourceIndex: 0, quote: 'y'.repeat(14) },
  ];
  assert.deepEqual(claimCoverage(body, claims).orphanClaims, ['Bu cümle metinde hiç yok ve uydurma.']);
});

test('claimCoverage does not let a tiny claim sentence cover a long one', () => {
  const body = 'Başvuru için pasaport ve fotoğraf ve dilekçe ve diploma gerekir.';
  const claims = [{ sentence: 'gerekir.', sourceIndex: 0, quote: 'x'.repeat(14) }];
  assert.equal(claimCoverage(body, claims).uncovered.length, 1);
});

test('promiseSentences flags outcome promises and lets negated statements pass', () => {
  const body = [
    'Başvurunu biz yaparsak vizeyi kesin alırsın.',
    'Sana %100 garanti veriyoruz.',
    'İş bulmanı garanti ediyoruz.',
    'Burs kazanmanı sağlarız.',
    'Kabul garantisi yoktur ve kimse bunu veremez.',
    'Vize kararını yalnızca konsolosluk verir.',
  ].join('\n\n');
  const hits = promiseSentences(body);
  assert.equal(hits.length, 4, JSON.stringify(hits));
  assert.ok(hits[0].startsWith('Başvurunu biz'));
});

test('promiseSentences does not read a word inside a fact token key ("minimum-garanti") as a promise', () => {
  assert.deepEqual(promiseSentences('2026 yılı için tutar {{fact:fransa-asgari-ucret.minimum-garanti-2026}} olarak belirlenmiştir.'), []);
  assert.equal(promiseSentences('Bu kurum sana vize garantisi verir.').length, 1);
});

test('companyMentions finds the company name in a body, whatever the case', () => {
  assert.deepEqual(companyMentions('Biz Campus Global olarak yardım ederiz. CAMPUS GLOBAL sana yazar.').length, 2);
  assert.deepEqual(companyMentions('Hiçbir şirket adı geçmiyor.'), []);
});

test('a sentence that only points to one of our pages needs no claim, even when it names a topic word', async () => {
  const { needsClaim, isPointer } = await import('../engine/detect.mjs');
  assert.equal(needsClaim('Almanya’da burs seçeneklerini [Almanya bursları](/ulkeler/almanya/burslar/) sayfasında topladık.'), false);
  assert.equal(needsClaim('Okul ücretlerini [ELS Houston](/dil-okullari/amerika/houston/els/) sayfasındaki tabloda bulursun.'), false);
  assert.equal(needsClaim('Burs başvurusu zorunlu olarak DAAD üzerinden yapılır, ayrıntı [burslar](/ulkeler/almanya/burslar/) sayfasında.'), true, 'an obligation word keeps the claim');
  assert.equal(needsClaim('Burs başvurusu 1 Mart’a kadar, ayrıntı [burslar](/ulkeler/almanya/burslar/) sayfasında.'), true, 'a figure or a month keeps the claim');
  assert.equal(needsClaim('Burs ücretleri yüksek.'), true, 'no link: not a pointer');
  assert.equal(isPointer('Bursları [x](https://www.daad.de/) sayfasında bul.'), false, 'an external link is not a pointer to our page');
});

test('false alarms of the second real run: "süreci" (process), "yaşam" (life) and advice to look things up', async () => {
  const { needsClaim } = await import('../engine/detect.mjs');
  assert.equal(needsClaim('Parcoursup ile başvuru sürecini [Fransa’da üniversite](/universite/fransa/) sayfasında anlattık.'), false);
  assert.equal(needsClaim('Harcamalarını kendi bütçene ve yaşam tarzına göre yönlendirebilirsin.'), false);
  assert.equal(needsClaim('Güncel yasal sınırları resmî sayfada kendin de inceleyebilirsin.'), false);
  assert.equal(needsClaim('Başvuru süresi iki haftadır.'), true);
  assert.equal(needsClaim('On sekiz yaşından küçükler için kural farklı.'), true);
});

test('a pointer to one of our tools needs no claim (TUM run false alarm)', async () => {
  const { needsClaim } = await import('../engine/detect.mjs');
  assert.equal(needsClaim('Alman sistemine göre lise diplomanın [NC notunu](/araclar/nc-hesaplama/) çevirip puan hesaplama aracımızla durumunu görebilirsin.'), false);
});
