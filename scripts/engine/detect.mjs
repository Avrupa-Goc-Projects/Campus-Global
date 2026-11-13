// Deterministic detectors of the verify step (seo-engine plan 3, decision 6). They are conservative on purpose:
// they flag more than they should, because a flagged sentence only costs the writer a claim, while a missed
// factual sentence is what the independent review measures. Turkish text, Markdown bodies with fact tokens.
import { plainSentence, splitSentences } from './util.mjs';

const TOKEN = /\{\{fact:[a-z0-9-]+\.[a-z0-9-]+\}\}/g;
const MONTH = /\b(?:ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)\p{L}*/iu;
const LINK = /!?\[([^\]]*)\]\(([^)]*)\)/g;

// `(?<!\p{L})` instead of `\b`: `\b` does not see Turkish letters as word characters ("şart", "ücret").
const WB = '(?<![\\p{L}\\p{N}])';
const WE = '(?![\\p{L}])';
/**
 * Strong words state a rule, an obligation, a permission, a limit or a deadline by themselves: a sentence with one
 * needs a claim.
 */
const STRONG_WORDS = [
  new RegExp(`${WB}(?:zorunlu\\p{L}*|zorunda\\p{L}*|mecbur\\p{L}*|yükümlü\\p{L}*|şart\\p{L}*|yasak\\p{L}*|izin\\p{L}*|muaf\\p{L}*|hak(?:kı|kın|kında|ları|kını)${WE})`, 'iu'),
  new RegExp(`${WB}gerek(?:ir|iyor|li|mez|mektedir|lidir|ecek|mekte|sin|siz)${WE}`, 'iu'),
  /\p{L}+(?:malı|meli)(?:sın|siniz|dır|dir)?(?!\p{L})/iu,
  new RegExp(`${WB}(?:en az(?!ından)|en fazla|en geç|en erken|en düşük|en yüksek|asgari(?!\\s+ücret)|azami|üst sınır|alt sınır|sınır\\p{L}*|kota\\p{L}*)${WE}`, 'iu'),
  new RegExp(`${WB}(?:son başvuru|son tarih\\p{L}*|başvuru süresi|başvuru tarihi|deadline)${WE}`, 'iu'),
];
/**
 * Soft words name an amount, a duration, a date or a measure ("ücret", "süre", "aylık", "asgari ücret") without stating
 * anything. Engine v2: a sentence with only soft words needs a claim only when it also asserts something with them
 * (ASSERT: is charged, is not paid, rises, is set, applies, is valid, lasts, is high or low...). A connective sentence ("net kazanç
 * kesintilere göre değişir", "yaşam maliyeti şehre göre farklılık gösterir") is free.
 */
const SOFT_WORDS = [
  new RegExp(`${WB}(?:yasal\\p{L}*|süre(?![çc])\\p{L}*|tarih\\p{L}*|takvim\\p{L}*|asgari ücret\\p{L}*)`, 'iu'),
  new RegExp(`${WB}(?:ücret\\p{L}*|harç\\p{L}*|bedel\\p{L}*|tutar\\p{L}*|maliyet\\p{L}*|fiyat\\p{L}*|hibe\\p{L}*|burs\\p{L}*|taksit\\p{L}*|depozito\\p{L}*|vergi\\p{L}*)`, 'iu'),
  new RegExp(`${WB}(?:yaş(?!am|an|ad|ay|ıyor)\\p{L}*|puan\\p{L}*|kredi\\p{L}*|ects|akts)${WE}`, 'iu'),
  new RegExp(`${WB}(?:günlük|haftalık|aylık|yıllık|saatlik)${WE}`, 'iu'),
];
const ASSERT = new RegExp(
  `${WB}(?:alın(?:ır|maz|mıyor|maktadır|acak|mamaktadır)|öden(?:ir|mez|mektedir|ecek|miyor)|öde(?:r|mez|meniz|men)${WE}|yok(?:tur)?${WE}|ücretsiz\\p{L}*|bedava|artırıl\\p{L}*|artı(?:ş\\p{L}*|yor|rılacak)|art(?:tı|acak|ar|maktadır)${WE}|yüksel(?:di|ecek|ir|iyor|tildi)\\p{L}*|düş(?:tü|ecek|ürül\\p{L}*|üyor)|belirlen\\p{L}*|uygulan\\p{L}*|geçerli\\p{L}*|sür(?:er|üyor|mektedir|ecek|mez)${WE}|başla(?:r|yacak|dı|maktadır)${WE}|bit(?:er|ecek|ti)${WE}|kapan(?:ır|acak|ıyor)${WE}|açıl(?:ır|acak|ıyor)${WE}|dahil\\p{L}*|yüksek\\p{L}*|düşük\\p{L}*|pahalı\\p{L}*|ucuz\\p{L}*|kapsa(?:r|maz|mıyor|maktadır)${WE}|karşıla(?:nır|nmaz|r|maz)${WE})`,
  'iu',
);
const softAssertion = (lex) => SOFT_WORDS.some((re) => re.test(lex)) && ASSERT.test(lex);
/** A sentence that only tells the reader to check the official page makes no claim about the world. */
const VERIFY_ADVICE = /(?:teyit|doğrula|kontrol|incele)\p{L}*/iu;

/** A sentence without its links (text and target): the title of another page ("... 5 aşama") states nothing about the world. */
const withoutLinks = (s) => s.replace(LINK, ' ');

/**
 * A sentence that only points the reader to one of our pages ("Burs seçeneklerini [Almanya bursları](/...) sayfasında
 * topladık."): it holds an internal link and a pointing verb, and no figure, month, obligation, limit or deadline word.
 * It may name a topic ("burs", "ücret") without stating anything about it, so it needs no claim (engine-quality pass:
 * a link must sit in a sentence about the linked page).
 */
const POINTER = /(?:\bbak\p{L}*|göz at\p{L}*|\bsayfa(?:sı|sında|mızda|larında)\b|rehber(?:i|inde|imizde)\b|anlat(?:tık|ıyor|ıyoruz|an)\b|topla(?:dık|dığımız)\b|listele(?:dik|diğimiz|iyor)\b|derle(?:dik|diğimiz)\b|bul(?:abilirsin|ursun)\b|okuyabilirsin\b|geçebilirsin\b|görebilirsin\b|hesaplayabilirsin\b|ara(?:cımız|cımızla|cıyla|cını)\b)/iu;
const STATEMENT_WORDS = STRONG_WORDS;
export function isPointer(sentence) {
  const s = String(sentence ?? '');
  if (!/\]\(\//.test(s)) return false;
  const lex = withoutLinks(s);
  if (/\{\{fact:/.test(s) || /\d/.test(lex) || MONTH.test(lex)) return false;
  if (STATEMENT_WORDS.some((re) => re.test(lex))) return false;
  return POINTER.test(lex);
}

// ---- the wider claim rule (engine v2) ------------------------------------------------------------------------------
// A plain factual sentence with no figure and no rule word escaped every check in version 1 (TUM: "prestijli", a
// ranking leader, "thousands of students"). Three word lists close that gap. A flagged sentence needs a claim (or the
// writer removes it); verification advice does not excuse it, a sentence that only points to our page does.
// `(?<!\p{L})` instead of `\b`: `\b` does not see Turkish letters as word characters.
const L = '(?<![\\p{L}\\p{N}])';
const R = '(?![\\p{L}])';
/** Superlatives ("en iyi", "en prestijli"), except adverbs and advice ("en azından", "en güncel bilgi"). */
const SUPERLATIVE = new RegExp(`${L}en\\s+(?!(?:az|fazla|geç|erken|azından|başta|sonunda|güncel\\p{L}*|doğru\\p{L}*|iyisi)${R})\\p{L}{2,}`, 'iu');
const RANKING = new RegExp(
  `${L}(?:prestij\\p{L}*|lider\\p{L}*|önde gelen\\p{L}*|öncü\\p{L}*|dünyanın|dünyaca|dünya çapında|ünlü\\p{L}*|saygın\\p{L}*|köklü\\p{L}*|seçkin\\p{L}*|tanınmış|elit\\p{L}*|sıralama\\p{L}*|sıralan\\p{L}*|sıralarda|sırada|birinci\\p{L}*|rekor\\p{L}*|binlerce|yüzlerce|onlarca|milyonlarca|popüler\\p{L}*|sayılı|ilk\\s+(?:on|yirmi|elli|yüz)${R}|çoğu|çoğunluğ\\p{L}*)`,
  'iu',
);
/** Spelled-out numbers (never "bir": it is also the article), bare or with an ordinal, distributive or "-lık" suffix. */
const NUMBER_WORD = new RegExp(`${L}(?:iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin|milyon|milyar)(?:inci|ıncı|uncu|üncü|nci|ncı|ncu|ncü|şer|şar|er|ar|lık|lik|luk|lük)?${R}`, 'iu');
/** A named institution: an institution word with a capital letter, or an acronym of two to six capitals (DAAD, TUM). */
const INSTITUTION = /(?:Üniversite\p{L}*|Universit\p{L}*|Hochschule\p{L}*|Bakanlı\p{L}*|Enstitü\p{L}*|Kurum\p{L}*|Kurul\p{L}*|Ajans\p{L}*|Konsey\p{L}*|Komisyon\p{L}*|Hükümet\p{L}*|Belediye\p{L}*|Akademi\p{L}*|Fakülte\p{L}*|Kolej\p{L}*|Vakf\p{L}*|Vakıf\p{L}*|Büyükelçili\p{L}*|Konsoloslu\p{L}*|Servis\p{L}*|Müdürlü\p{L}*|Daire\p{L}*|Ofis\p{L}*|Merkez\p{L}*|Birli\p{L}*)|(?<![\p{L}\p{N}])\p{Lu}{2,6}(?![\p{L}])/u;
/** Verbs and endings that state a fact about an institution (founded, offers, is, has, ranks, decides, accepts). */
const FACT_VERB = new RegExp(
  `${L}(?:kuruldu\\p{L}*|kurulmuş\\p{L}*|kurulan|yer al\\p{L}*|bulun\\p{L}*|sahip\\p{L}*|sun(?:ar|uyor|maktadır|ulur|duğu|an)${R}|ver(?:ir|iyor|mektedir|ilir|en)${R}|kabul ed\\p{L}*|barındır\\p{L}*|ev sahipliği|tanın\\p{L}*|kazan\\p{L}*|faaliyet\\p{L}*|bağlı\\p{L}*|üye\\p{L}*|belirle\\p{L}*|düzenle\\p{L}*|yönet\\p{L}*|öde\\p{L}*|sağla\\p{L}*|var${R}|yok${R})|\\p{L}{3,}(?:dır|dir|dur|dür|tır|tir|tur|tür)${R}`,
  'iu',
);

/** Why a sentence needs a claim under the wider rule (empty when it does not); `lex` is the sentence without links. */
function wideReasons(lex) {
  const out = [];
  const sup = SUPERLATIVE.exec(lex) ?? RANKING.exec(lex);
  if (sup) out.push(`ranking or superlative "${sup[0].trim()}"`);
  const num = NUMBER_WORD.exec(lex);
  if (num) out.push(`spelled-out number "${num[0]}"`);
  const inst = INSTITUTION.exec(lex);
  if (inst && FACT_VERB.test(lex)) out.push(`named institution "${inst[0]}" with a verb of fact`);
  return out;
}

/** Every reason a sentence needs a claim: a figure token, a digit, a month or rule word, or the wider rule. */
export function claimReasons(sentence) {
  const s = String(sentence ?? '');
  const out = [];
  if (/\{\{fact:/.test(s)) out.push('a figure token');
  const lex = withoutLinks(s);
  if (/\d/.test(lex)) out.push('a digit');
  const pointer = isPointer(s);
  if (!pointer) out.push(...wideReasons(lex));
  if (out.length) return out;
  const strong = MONTH.test(lex) || STRONG_WORDS.some((re) => re.test(lex));
  if (!(strong || softAssertion(lex))) return [];
  if (pointer || VERIFY_ADVICE.test(lex)) return [];
  return [strong ? 'a month, rule, obligation, limit or deadline word' : 'an amount, duration or date word with a verb that states something'];
}

/** True when a sentence states something checkable (figure, date, duration, age, deadline, rule, obligation). */
export function needsClaim(sentence) {
  const s = String(sentence ?? '');
  if (/\{\{fact:/.test(s)) return true;
  const lex = withoutLinks(s);
  if (/\d/.test(lex)) return true;
  if (!isPointer(s) && wideReasons(lex).length) return true;
  if (!(MONTH.test(lex) || STRONG_WORDS.some((re) => re.test(lex)) || softAssertion(lex))) return false;
  if (isPointer(s)) return false;
  return !VERIFY_ADVICE.test(lex);
}

// ---- figures outside tokens ----------------------------------------------------------------------------------------

const UNIT_ROOTS = ['euro', 'eur', 'avro', 'tl', 'lira', 'dolar', 'usd', 'sterlin', 'gbp', 'pound', 'gün', 'hafta', 'ay', 'yıl', 'sene', 'saat', 'dakika', 'dk', 'yaş', 'puan', 'kredi', 'ects', 'akts', 'yüzde'];
const UNIT_ADJECTIVES = ['aylık', 'haftalık', 'yıllık', 'günlük', 'saatlik'];
const UNIT_ENDINGS = ['', 'lık', 'lik', 'luk', 'lük', 'da', 'de', 'ta', 'te', 'dan', 'den', 'tan', 'ten', 'a', 'e', 'ya', 'ye', 'ı', 'i', 'u', 'ü', 'yı', 'yi', 'ın', 'in', 'un', 'ün', 'nın', 'nin', 'ları', 'leri', 'lar', 'ler', 'ında', 'inde', 'ına', 'ine', 'sı', 'si', 'su', 'lığı', 'liği'];
const UNIT_WORDS = new Set([...UNIT_ADJECTIVES, ...UNIT_ROOTS.flatMap((r) => UNIT_ENDINGS.map((e) => r + e))]);
const isUnitWord = (w) => UNIT_WORDS.has(w.toLocaleLowerCase('tr'));

/** A text line with tokens, link targets, inline code and fenced code blanked out (same length is not needed). */
function scannableLines(body) {
  const out = [];
  let fence = null;
  String(body ?? '').split(/\r?\n/).forEach((raw, i) => {
    const open = /^\s{0,3}(`{3,}|~{3,})/.exec(raw);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length) fence = null;
      return;
    }
    if (open) {
      fence = open[1];
      return;
    }
    const line = raw.replace(/\[\[facts:[a-z0-9-]+\]\]/g, ' ').replace(TOKEN, ' TOKEN ').replace(/\]\([^)]*\)/g, '] ').replace(/(`+)(.+?)\1/g, ' ');
    out.push({ line: i + 1, text: line });
  });
  return out;
}

/**
 * Figures typed by hand in a body: a number with a currency, percent, time, age or points unit, or a currency
 * sign next to a number. Fact tokens, the facts block, link targets, code and a year followed by "yıl" ("2026 yılı")
 * are not figures. Returns `[{ text, line }]`.
 */
export function figuresOutsideTokens(body) {
  const found = [];
  for (const { line, text } of scannableLines(body)) {
    for (const m of text.matchAll(/(?:€|\$|£|₺|%)\s?\d+(?:[.,]\d+)*/g)) found.push({ text: m[0], line });
    for (const m of text.matchAll(/(?<![\p{L}\d.,/-])\d+(?:[.,]\d+)*\s?(?:%|€|\$|£|₺)/gu)) found.push({ text: m[0], line });
    for (const m of text.matchAll(/(?<![\p{L}\d.,/-])(\d+(?:[.,]\d+)*)(\s+|(?=[\p{L}]))([\p{L}]+)/gu)) {
      const [whole, num, , word] = m;
      if (!isUnitWord(word)) continue;
      if (/^(?:19|20)\d\d$/.test(num) && /^yıl/iu.test(word)) continue;
      found.push({ text: whole.replace(/\s+/g, ' '), line });
    }
  }
  const seen = new Set();
  return found.filter((f) => !seen.has(`${f.line}:${f.text}`) && seen.add(`${f.line}:${f.text}`));
}

// ---- claim coverage ----------------------------------------------------------------------------------------------

/** A claim sentence covers a body sentence when both are equal after normalising, or one holds the other and is at least 60% as long. */
function sentencesMatch(a, b) {
  if (a === b) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 0.6 * long.length && long.includes(short);
}

/**
 * Compares the sentences of a body with the claims of the draft. `uncovered`: sentences that need a claim and have
 * none (original text). `orphanClaims`: claims whose sentence is nowhere in the body (a claim that checks nothing).
 */
export function claimCoverage(body, claims) {
  const sentences = splitSentences(body);
  const plainBody = sentences.map(plainSentence);
  const plainClaims = (claims ?? []).map((c) => plainSentence(c.sentence));
  const uncovered = sentences.filter((s, i) => needsClaim(s) && !plainClaims.some((c) => sentencesMatch(c, plainBody[i])));
  const orphanClaims = (claims ?? []).filter((c, i) => !plainBody.some((b) => sentencesMatch(plainClaims[i], b))).map((c) => c.sentence);
  return { uncovered, orphanClaims };
}

// ---- promises and the company ------------------------------------------------------------------------------------

const NEGATION = /\b(?:yok\p{L}*|vermez\p{L}*|vermiyor\p{L}*|verilmez\p{L}*|vermeyiz|veremez\p{L}*|vermemiz|değil\p{L}*|sunmaz\p{L}*|sunmuyor\p{L}*|edilmez\p{L}*|etmeyiz|etmez\p{L}*|edemez\p{L}*|bulunmaz\p{L}*|bulunmuyor|sağlamaz\p{L}*|sağlayamaz\p{L}*|taahhüt etmeyiz)\b/iu;
const OUTCOME = /\b(?:vize\p{L}*|kabul\p{L}*|burs\p{L}*|iş\b|işe\b|iş bul\p{L}*|oturum\p{L}*|yerleş\p{L}*)/iu;
const PROMISE_PATTERNS = [
  /garanti/iu,
  /\bkesin(?:likle)?\b.*\b(?:al\p{L}*|kabul\p{L}*|kazan\p{L}*|çık\p{L}*|onay\p{L}*|bul\p{L}*|yerleş\p{L}*)\b/iu,
  /\b(?:sağlarız|sağlıyoruz|kazandırırız|buluruz|buluyoruz|yerleştiririz|aldırırız|alırız|alıyoruz)\b/iu,
];

/** Sentences that promise an outcome (visa, admission, job, scholarship) without a negation. */
export function promiseSentences(body) {
  return splitSentences(body).filter((s) => {
    const lex = withoutLinks(s).replace(TOKEN, ' '); // a token key such as "minimum-garanti" is not a promise
    if (NEGATION.test(lex)) return false;
    return PROMISE_PATTERNS.some((re) => re.test(lex)) && (OUTCOME.test(lex) || /garanti/iu.test(lex));
  });
}

/** Every mention of the company name in a text. */
export function companyMentions(text) {
  return [...String(text ?? '').matchAll(/campus\s+global/giu)].map((m) => m[0]);
}
