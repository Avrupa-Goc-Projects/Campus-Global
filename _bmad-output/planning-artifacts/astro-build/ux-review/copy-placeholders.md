# UX review, lens: copy and placeholders

Date: 2026-11-04. Scope: what a visitor reads on the preview (http://localhost:8942/, same build as campusglobal.kadiray.com) and why parts of it read as "nonsense". Report only, no project files edited.

Method: parsed the frontmatter `h1`, `pill`, `headTerm` of all 260 page entries in `src/content/pages` (fixtures excluded; lengths counted in characters, not bytes), fetched the visible `<main>` text of `/`, `/universite/`, `/yuksek-lisans/`, `/universite/italya/`, `/ulkeler/italya/`, `/universite/polonya/`, counted `[veri: ...]` chips in `dist/**/index.html`, and read the screenshots in the scratchpad `ux-shots` folder plus the user's own hero screenshot. I did not open a browser; the story player text was read from `src/content/stories/*.json` and `src/scripts/story-player.ts`, not watched live.

## Headline numbers

| What | Count |
|---|---|
| Page entries | 260 |
| H1 longer than 45 characters | **240 of 260** (median 57, max 77, 96 pages at 60+) |
| H1 built as "Head term: tagline" | 206 of 260 |
| H1 ending: period / question mark / nothing | 128 / 33 / 99 (no rule) |
| Pill whose words are fully repeated in the H1 | 113 of 259 |
| `[veri: ...]` chips in the built site | 1,847 chips, on all 265 built pages (every page has at least the footer chips) |
| Most frequent chips | ICEF IAS link (396), Instagram / YouTube / TikTok (262 each, footer of every page) |
| Story files whose slide text is a real sentence | 0 of 21 (every slide body is a `[veri: ...]` chip) |
| Pages whose story rail is only "Veli gözüyle" | 17, and they are the priority-country pages (İtalya, Polonya, Macaristan, Çekya) |

The user's screenshot shows the core of the problem in one frame: a 4-line H1 that repeats the eyebrow above it, a yellow `[veri: Google puanı]` chip in the trust line, 8 "örnek" pills on the rings, and the hero player's main sentence is `[veri: öğrenci yorumu]`.

---

## 1. H1s: too long, keyword-led, repetitive

### What is wrong

- Desktop `.h1` is `clamp(2.375rem, 1.45rem + 3.7vw, 4rem)` (64px at 1440) inside a ~700px column, so roughly 20 characters fit per line. Mock C's H1s were 29 to 47 characters ("Gidenlerden dinle, sonra kendi planını yap." is 43) and ran 2 lines. The SEO pass turned them into "Head term: tagline" sentences of 55 to 77 characters, so the white `.hl` boxes stack 3 to 4 deep (home 4 lines, `/universite/italya/` 3 lines, `/rehber/yurtdisinda-tip-okumak/` 3 lines in the screenshots).
- The keyword is put in front raw, sometimes ungrammatically: "Almanya üniversite **danışmanlık**: ..." (`/ulkeler/almanya/`), "Almanya üniversite **başvuru**: ..." (`/universite/almanya/basvuru/`), "İtalya üniversite **başvuru**: yedi adımda süreç" (`/universite/italya/basvuru/`), "İtalya yüksek lisans mimarlık: ..." (`/yuksek-lisans/italya/mimarlik/`), "Polonya **yurtdışı eğitim danışmanlığı**: ..." (`/ulkeler/polonya/`, `/ulkeler/cekya/`), "Yurtdışında ücretsiz üniversite eğitimi veren ülkeler: koşullarıyla" (dangling tail), "Uni assist nedir?" (brand is "uni-assist").
- The taglines repeat across pages, so the site reads templated:
  - "yolunu seç, takvimi kur." on all 4 country hubs `/ulkeler/italya|polonya|macaristan|cekya/` (and "yolunu seç, belgeleri erken kur." on `/ulkeler/almanya/`).
  - "kabulden sonra dosyayı sırayla kur" / "dosyayı sırayla kur" on 5 pages (`/ulkeler/*/vize/`, `/universite/almanya/basvuru/`).
  - "toplam ne kadar tutar?" on 3 price pages, "kalem kalem" in 6 H1s, "baştan" in 8, "birlikte" in 18, "birlikte planlanır" in 3 (`/universite/polonya/`, `/universite/macaristan/`, `/universite/macaristan/tip/`).
  - "büyük kurumlar, sıralama ve seçim ölçütleri" twice (`/universite/polonya/universiteler/`, `/universite/cekya/universiteler/`); "şartları ve başvuru adımlarını baştan gör" twice (`/yuksek-lisans/polonya/`, `/yuksek-lisans/cekya/`); "harç ve yaşam gideri ayrı okunur" twice.
- Spelling and naming drift: "Yurtdışı/Yurtdışında" in 32 H1s, "Yurt dışı/Yurt dışında" in 3 (`/rehber/cocugumu-yurtdisinda-okutmak/`, `/araclar/butce-hesaplama/`, `/ulkeler/yurtdisinda-en-ucuz-universite/`). "Amerika" in nav and destination grid, "ABD" in ticker, strips, footer and in one H1 together with Amerika ("Amerika’da yüksek lisans: ABD master bir proje olsun.").
- Eyebrow / pill duplication: home eyebrow "Yurtdışı eğitim danışmanlığı" sits directly above an H1 that starts with "Yurtdışı eğitim danışmanlığı:". On 113 inner pages the pill ("Üniversite · Almanya") is already fully said by the H1 ("Almanya’da üniversite okumak"). Pill vocabulary is also inconsistent: "Dil okulları" (19) vs "Dil okulu" (14), "Yurtdışında lise" vs "Lise", "Sınav" vs "Sınav hazırlık", "Diploma ve sertifika" vs nav "Diploma & sertifika", "Üniversite · Ülke rehberi" on `/universite/italya/` but "Üniversite · Almanya" on `/universite/almanya/`, "Yüksek lisans · Master, MBA, graduate" (English word).

### The fix (one pattern, all pages)

Keep the head term inside the H1 for SEO, but move it to a small first line that uses the existing eyebrow look, and keep only a short line in the white highlight.

1. Schema (`src/content.config.ts`, pages): add optional `h1Kicker: string` and treat `h1` as the big line. Migration script: for the 206 colon H1s, `h1Kicker = h1.split(':')[0]`, `h1 = tail` with the first letter upper-cased; then hand-edit tails over 42 characters.
2. `src/components/sections/Hero.astro`: render
   `<h1 id="hero-title" class="h1">{kicker && <span class="h1-k">{kicker}<span class="sr-only">: </span></span>}<span class="hl">{h1}</span></h1>`
   and stop rendering the pill / eyebrow `<p>` when `kicker` is set (`{pill && !eyebrow && !kicker && ...}`, same for `eyebrow`). Pass `h1Kicker` through `page-data.ts` and the templates that call Hero (and `HomePage.astro` from `core/home.md`).
3. CSS (`src/styles/cg-extra.css`): `.h1-k { display:block; margin-bottom:.5rem; font-size:.875rem; line-height:1.3; font-weight:720; letter-spacing:0; color:var(--color-teal-700); }` (same values as `.cg-eyebrow`), and on phones the same 0.8125rem the pill uses.
4. Rule for the big line: 26 to 42 characters, max 2 lines at 1440, no head-term repetition, end with a period (or "?" for questions). Rule for the kicker: the head term in natural Turkish (inflected, "danışmanlığı" not "danışmanlık").
5. `<title>` and `description` stay as they are, so the SERP keeps the full keyword phrase.

This is my judgement on SEO: the H1 text node still starts with the head term and search engines read the whole `<h1>` text, so I do not expect a ranking loss; I have not tested it.

### Exact new H1 for the 20 most visible pages

| Page | Kicker (small line, inside H1) | Big highlighted line | Chars |
|---|---|---|---|
| `/` | Yurtdışı eğitim danışmanlığı | Gidenlerden dinle, sonra kendi planını yap. | 28 / 43 |
| `/universite/` | Yurtdışında üniversite | Lisansı dünyanın başka bir yerinde yaz. | 22 / 39 |
| `/yuksek-lisans/` | Yurtdışında yüksek lisans | Masterına bir hikâye yazarak başla. | 25 / 35 |
| `/dil-okullari/` | Yurtdışı dil okulu | Dili konuşulduğu yerde öğren. | 18 / 29 |
| `/lise/` | Yurtdışında lise | Üniversite yolu lisede çizilir. | 16 / 31 |
| `/yaz-okulu/` | Yurtdışında yaz okulu | Bir yaz, yeni bir dil, yeni arkadaşlar. | 21 / 39 |
| `/work-and-travel/` | Work & Travel nedir? | Tatile benzer, ama bir programdır. | 20 / 34 |
| `/ulkeler/italya/` | İtalya eğitim danışmanlığı | Dört yol var: hangisi senin? | 26 / 28 |
| `/universite/italya/` | İtalya’da üniversite okumak | Önce bölümün sınavına bak. | 27 / 26 |
| `/yuksek-lisans/italya/` | İtalya’da yüksek lisans | Program, şart ve takvim tek planda. | 23 / 35 |
| `/ulkeler/almanya/` | Almanya üniversite danışmanlığı | Yolunu seç, belgeleri erken hazırla. | 31 / 36 |
| `/universite/almanya/` | Almanya’da üniversite okumak | Kamu üniversitesi planlı bir yol ister. | 28 / 39 |
| `/yuksek-lisans/almanya/` | Almanya’da yüksek lisans | Programı bul, dil şartını erken netleştir. | 24 / 42 |
| `/universite/polonya/` | Polonya’da üniversite okumak | Şehri seç, gerisi ona göre kurulur. | 28 / 35 |
| `/universite/macaristan/` | Macaristan’da üniversite okumak | Alan, sınav ve bütçe aynı masada. | 31 / 33 |
| `/universite/cekya/` | Çekya’da üniversite okumak | İki yol var, ücret farkı büyük. | 26 / 31 |
| `/universite/ingiltere/` | İngiltere’de üniversite okumak | UCAS takvimini baştan kur. | 30 / 26 |
| `/yuksek-lisans/amerika/` | Amerika’da yüksek lisans | Master, hayalden çok bir proje olsun. | 24 / 37 |
| `/rehber/yurtdisinda-tip-okumak/` | Yurtdışında tıp okumak | Ülke ülke sınav, dil ve ücret. | 22 / 30 |
| `/araclar/butce-hesaplama/` | Yurt dışında üniversite okumanın maliyeti | Kalem kalem hesapla. | 41 / 20 |

Notes:
- Seven big lines are mock C's own H1s (home, universite hub, yuksek-lisans hub, dil hub, work-and-travel, universite/almanya, yuksek-lisans/amerika with "ABD" swapped for consistency), so they keep the copy the user already liked.
- The other three country hubs need different tails from Italy's, not "yolunu seç, takvimi kur" four times: `/ulkeler/polonya/` kicker "Polonya eğitim danışmanlığı" (drop "yurtdışı"), `/ulkeler/macaristan/` "Macaristan eğitim danışmanlığı", `/ulkeler/cekya/` "Çekya eğitim danışmanlığı"; big lines to be written from each page's own lead (for example Çekya: "Çekçe ücretsiz, İngilizce ücretli." only if the content team confirms the fact; I have not verified it).
- Fix the ungrammatical kickers on the remaining pages in the same pass: "Almanya üniversite başvurusu", "İtalya üniversite başvurusu", "İtalya’da mimarlık yüksek lisansı", "uni-assist nedir?".
- Pick one spelling: "yurtdışı" (search volume, already 32 of 35) or TDK's "yurt dışı"; apply it everywhere in visible copy. Pick "Amerika" for display (nav, grid, H1s already use it) and replace "ABD" in `src/data/proof.ts`, `src/data/footer.ts` and story subs.
- Pill vocabulary, if pills stay on pages without a kicker: one label per line id from `lines.json` ("Dil okulu", "Üniversite", "Yüksek lisans", "Lise", "Yaz okulu", "Work & Study", "Work & Travel", "Diploma & sertifika", "Sınav hazırlık"); second part is the country, never "Ülke rehberi" or "Genel bakış"; replace "graduate".

The full list of the 240 H1s over 45 characters is in the appendix at the end of this file.

---

## 2. Gap chips `[veri: ...]` on the preview

### What is wrong

- 1,847 chips across 265 pages. Every page has 5 in the footer alone (`[veri: ICEF IAS bağlantısı]`, Instagram, YouTube, TikTok, plus office district/address on some), and the same ICEF chip again in the "Veliler için güvenceler" list and the home proof panel.
- On the home hero the first thing after the CTA is `[veri: Google puanı] Google’da`; the hero player's sentence is `[veri: öğrenci yorumu]` with a `[veri: öğrenci adı, yaşı, şehri]` sticker.
- Chips sit beside sample numbers for the same metric on the same page: home ProofPanel shows "4,9 / 5, 1.240 yorum, 12.500+" (sample), while the StoryCards stats below show `[veri: öğrenci sayısı]`, `[veri: Google puanı]`, `[veri: yorum sayısı]`, and the hero trust line shows `[veri: Google puanı]`. A visitor sees the rating both "known" and "missing".
- Cost tables on P0 pages are all chips (`/universite/italya/`: harç, kira, sınav, belge, vize all `[veri: ...]`) while the prose 30 lines above gives real figures (Bologna 157,04 euro fixed fee, ER.GO max 7.171,11 euro).

### The fix: hide by default on preview, show with `?gaps=1`

Production behaviour stays as is (blocks dropped at build time). Preview by default should look like production with samples, and the content team turns the chips on when they need them.

1. `src/layouts/BaseLayout.astro`, in `<head>`, preview builds only (`{!isProd && <script is:inline>...}`):
   ```js
   try {
     var q = new URLSearchParams(location.search).get('gaps');
     if (q === '1') sessionStorage.setItem('cg-gaps', '1');
     if (q === '0') sessionStorage.removeItem('cg-gaps');
     if (q === '1' || sessionStorage.getItem('cg-gaps') === '1') document.documentElement.classList.add('cg-gaps');
   } catch (e) {}
   ```
2. `src/styles/global.css`, after `.ph`:
   ```css
   html:not(.cg-gaps) .ph,
   html:not(.cg-gaps) [data-gap-host],
   html:not(.cg-gaps) [data-gap-banner] { display: none !important; }
   ```
3. Mark the element that production drops with `data-gap-host` so no orphan text remains when only the chip is hidden:
   - `Hero.astro` trust `<li>` when `t.gap` is set (otherwise "Google’da" is left alone).
   - `Footer.astro`: the "Kaydı doğrula:" `<p>`, the WhatsApp `<p>`, the social block wrapper when no social URL exists, the address `<p>`.
   - `StoryCards.astro`: the two preview-only stat `<div class="stat">` (lines 82-83), the "Google yorumlarını oku" `<p>` (line 54), the ICEF " Kaydı doğrula" fragment.
   - `LaneChooser.astro`: the `pd-places` line when it is a gap.
   - `CostTable.astro`: the row whose value is a gap (production already drops it, line 56).
   - The "Veliler için güvenceler" ICEF item: wrap the trailing sentence "Kaydımızı resmî dizinden doğrulayabilirsiniz: [chip]" in a `data-gap-host` span.
4. `src/scripts/story-player.ts` (line 161-162): when the slide text matches `PLACEHOLDER` and `!document.documentElement.classList.contains('cg-gaps')`, set `this.ph.hidden = true`; same for `this.mention` (line 157). Better still, see finding 4: give sample stories sample text.
5. Optional: a small fixed "Eksik veri: 23 · göster" toggle link on preview only, linking to `?gaps=1`, so the content team knows the switch exists.

---

## 3. Sample proof that reads fake or contradicts the voice

### What is wrong

- Three different acceptance rates on one site: home "%96 kabul oranı" (ProofPanel, MiniProofBar), `/universite/*` "%93 kabul oranı", `/yuksek-lisans/*` "%91 kabul oranı", contact "%96 başvuruda kabul". Volume figures with "+" (12.500+, 2.100+, 1.800+, 3.400+, 2.600+) are round and unexplained. They are labelled "örnek" in a 11px pill only.
- The same pages repeat "Kabul garantisi vermeyiz", "Kabul ve vize kararını kurumlar verir". A premium, honest-advisor voice next to a big "%93 kabul oranı" reads like a sales claim; a real acceptance rate also needs a definition (of what, which year, which base) before it can be published (my judgement; I have not checked the advertising rules).
- The strip is per line, not per country: every `/universite/<country>/` page shows "Ece K. · TU München kabulü" and "Elif S. · Hollanda lisans kabulü". On `/universite/italya/` (screenshot) the only results are German and Dutch.
- When there is no strip (all `/ulkeler/*`, and every inner page in production), `ProofStrip.astro` still renders a full-width white card holding only "ICEF IAS #7081" (screenshot `desk-ulkeler-italya.jpg`). ICEF is then shown 3 times above the fold: top bar, hero trust line, this empty card.

### Fix

- `src/data/proof.ts` `strips`: remove the `%` "kabul oranı" / "başvuruda kabul" stat from every strip and from `homeCounters.acceptance` usage in `ProofPanel` and `MiniProofBar`; keep one volume figure plus the Google rating, and use the same student figure everywhere. When the client supplies a real rate, add it back with its definition line.
- Make `results` per country: add an optional `byCountry` map (for example `uni.it: [{flag:'it', who:'Deniz A.', what:'Bologna lisans kabulü'}]`) and pick `strip.byCountry[page.country] ?? strip.results` in `ProofStrip.astro`. At minimum, never show another country's flag on a country page: filter `results` to `flag === country` and fall back to no results row.
- `ProofStrip.astro` fallback branch (no strip or production): render nothing. ICEF is already in the top bar and the hero trust list.
- Per-item "örnek" pills: keep one label per block. On the hero rings drop the 8 per-ring "örnek" pills and keep the existing "Görseller örnektir" caption; in ProofPanel keep the one footer note and drop per-card pills. 19 "örnek" occurrences on home are noise.

---

## 4. Story rails: missing, irrelevant, or empty stories

### What is wrong

- There are 21 story files and none for İtalya, Polonya, Macaristan or Çekya. The 17 pages whose rail is only `[veli]` are exactly the priority-country pages: `/universite/italya/`, `/universite/italya/dsu-bursu/`, `/yuksek-lisans/italya/` (+ `/psikoloji/`, `/mimarlik/`, `/fiyatlar/`), `/universite/polonya/`, `/universite/macaristan/`, `/ulkeler/italya/`, `/ulkeler/polonya/`, `/ulkeler/macaristan/`, `/ulkeler/cekya/`, `/dil-okullari/italya/`, `/dil-okullari/almanya/`, `/dil-okullari/amerika/`, `/lise/isvicre/`, `/lise/kanada/`, `/lise/yatili-okullar/`. Their hero shows one ring ("Veli gözüyle"), a "Sıra sende" ring, and a desktop player of a mother and child titled "İlk sorusu neydi? [veri: velinin ilk sorusu]" under the heading "Üniversiteye gidenlerin hikâyeleri".
- Home rail order is Almanya, Malta, İngiltere, Yaz okulu, Hollanda, İrlanda, Amerika, Veli: no İtalya, Polonya, Macaristan, Çekya, while the brief's priority starts with İtalya. Hub rails: `/universite/` = Almanya, Hollanda, İngiltere; `/yuksek-lisans/` = İngiltere, Amerika, Hollanda. Hollanda appears on both hubs although it is not a priority country.
- All 21 stories have `[veri: ...]` as every slide's body text, so the autoplay player (the element the user likes most) only ever plays placeholders.

### Fix

- Add sample stories (`isSample: true`, consent false, production drops them as today): `it_lisans`, `it_yl`, `it_tip` (IMAT), `pl_tip`, `hu_tip`, `cz_lisans`, using existing sample photos with Italian / Central European scenes or new free-licence photos. Wire them in `sections.stories` of the 17 pages above and reorder home `homeOrder` to İtalya, Almanya, Polonya, Macaristan, İngiltere, Amerika, Malta (dil), Veli.
- Give every sample story short sample slide text in the voice of the existing sample reviews (for example `de_lisans` last slide: "Her adımı anneme ve bana sırayla gösterdiler."). Reviews and ticker already use invented sample quotes under the same "örnek" rule, so this is consistent with D5; keep the `[veri: ...]` key in a separate `gapKey` field so the gap report still lists it.
- Rule in `Hero.astro`: show the rail and the inline player only when at least 2 non-parent stories exist; otherwise hide both and let the H1 column take the width (or show one static photo card). A single "Veli gözüyle" ring is not a rail.
- Rename the rail title on pages whose stories are mixed: "Üniversiteye gidenlerin hikâyeleri" over a parent story is wrong; use "Gidenler ve aileleri anlatıyor" or keep the parent ring last only.

---

## 5. Other copy that reads wrong

| Where | What the visitor reads | Fix |
|---|---|---|
| `QuestionForm.astro` line 69 (home and every inner page) | "Sorunu okuyup sana dönüyoruz." The form has only name, phone and KVKK, no question field. | "Danışmanın seni arar. Yazmayı mı seversin? WhatsApp’tan yaz" |
| `/yuksek-lisans/` facts (`src/content/pages/yl/...hub`, line 49) | "3 program yönü: taught master, research, MBA ve uzmanlık" lists 4 items | value "4", or drop "ve uzmanlık" |
| `/yuksek-lisans/` facts line 50 | "4 adım: hedef, kısa liste, dosya, kabul ve vize" reads as 5 | "4 adım: hedef, kısa liste, dosya, kabul" |
| `/universite/italya/` chooser question | "Hedef bölümün nasıl değerlendiriliyor?" (the department is not the one being evaluated) | "Hedef bölümün nasıl öğrenci alıyor?"; section title "Hangi değerlendirme yoluna yakınsın?" to "Bölümün hangi yolla öğrenci alıyor?" |
| `/universite/italya/` body | "üç şey belirler: hedef bölümün giriş yöntemi, ön kayıt ve vize takvimi ve belge setin" (double "ve") | "üç şey belirler: bölümün giriş yolu, ön kayıt ile vize takvimi, belge setin." |
| `/universite/italya/` (and other T07 pages) section order | An H2 "Sonraki adım" sits mid-page, followed by "Son güncelleme", "Kaynaklar", then two more sections ("İtalya için adım adım", "İtalya bütçesi") | Move the prose block (including "Sonraki adım", date, sources) after the cost table, right before FAQ, or rename the H2 to "Sıradaki rehber" |
| `/ulkeler/italya/` facts | 3 facts and an empty 4th cell (screenshot) | add a 4th fact, e.g. "Harç: gelire göre (ISEE)", or render a 3-column grid |
| Home hero lead + H1 + lead form | "birlikte yazalım" 5 times, "birlikte" 12 times on home | after the H1 change, lead: "Dil okulu, üniversite ya da yüksek lisans: önce gidenleri izle, sonra bütçeni, okulunu ve vizeni konuşalım." |
| Home StoryCards stats row | repeats the three ProofPanel stats 2 sections later | remove the stats `<dl>` from `StoryCards.astro` on home |
| Home destination grid | a black "koşullu" pill beside "Nereye gitmek istersin?" | show it only with `?gaps=1` (same `data-gap-host` rule), it is an internal status |
| `src/data/footer.ts` lines 31-34 | "İngiltere’de dil okulu fiyatları" links to `/dil-okullari/ingiltere/` (fiyatlar page exists); "Almanya’da üniversite başvurusu" links to `/universite/almanya/` (`/basvuru/` exists); no İtalya guide | relink to `/dil-okullari/ingiltere/fiyatlar/` and `/universite/almanya/basvuru/`, and replace the IELTS or ABD item with "İtalya’da üniversite okumak" (`/universite/italya/`) |
| ICEF repetition | "IAS #7081" 7 times per home page (top bar, hero trust, proof panel badge, veli list, StoryCards stat, mini bar, footer) | keep top bar, proof panel, footer; drop hero trust on home, the StoryCards stat, the MiniProofBar item and the veli list item |
| Chooser lead | "Birine dokun, ne anlama geldiğini görelim." on most T07 pages | vary per page or shorten to "Birini seç, ne anlama geldiğini göstereyim." |
| `/dev/kitchen/`, `/fixture/detail/` | live on the public preview (200), full of chips | exclude from the preview deploy or add basic auth; at least `noindex` is already global |

---

## Appendix: every H1 over 45 characters (240)

Sorted by length, from frontmatter `h1`. Length in characters.

| Len | Pri | Path | H1 |
|---|---|---|---|
| 77 | P2 | `/work-and-study/` | Work & Study nedir? Eğitimin yanında, kuralların izin verdiği kadar çalışmak. |
| 74 | P0 | `/` | Yurtdışı eğitim danışmanlığı: gidenlerden dinle, planını birlikte yazalım. |
| 74 | P0 | `/universite/almanya/yks-sarti/` | Almanya’da üniversite okumak için YKS gerekli mi? Kısa cevap ve istisnalar |
| 73 | P0 | `/universite/macaristan/` | Macaristan’da üniversite okumak: alan, sınav ve bütçe birlikte planlanır. |
| 72 | P0 | `/universite/almanya/` | Almanya’da üniversite okumak: önce giriş yolunu, sonra bütçeyi netleştir |
| 72 | P1 | `/universite/cekya/cekce-hazirlik/` | Çekya Çekçe hazırlık: ücretsiz yolun kapısı bir yıllık dil hazırlığıdır. |
| 71 | P0 | `/universite/polonya/` | Polonya’da üniversite okumak: şehir, belge ve bütçe birlikte planlanır. |
| 71 | P2 | `/yuksek-lisans/kanada/` | Kanada’da yüksek lisans: program modeli ile vize planı birlikte okunur. |
| 70 | P1 | `/araclar/yks-ile-almanya-tercih-robotu/` | YKS ile Almanya tercih robotu: puanınla hangi bölüm, hangi üniversite? |
| 70 | P1 | `/yuksek-lisans/italya/fiyatlar/` | İtalya’da yüksek lisans ücretleri: harç sistemi okuldan okula değişir. |
| 69 | P0 | `/rehber/yurtdisinda-tip-okumak/` | Yurtdışında tıp okumak: ülke ülke sınav, dil ve ücret karşılaştırması |
| 69 | P2 | `/sertifika/ingiltere/` | İngiltere’de sertifika programları: seviye ve kurum, ad kadar önemli. |
| 69 | P1 | `/ulkeler/polonya-macaristan-cekya-karsilastirma/` | Polonya mı Macaristan mı Çekya mı: üç ülkeyi aynı ölçüyle karşılaştır |
| 69 | P1 | `/universite/amerika/community-college/` | Amerika’da community college: iki yıllık başlangıcın artı ve eksileri |
| 69 | P0 | `/yuksek-lisans/italya/mimarlik/` | İtalya yüksek lisans mimarlık: portfolyo ve müfredat birlikte okunur. |
| 68 | P1 | `/rehber/yuksek-lisans-kabul-sartlari/` | Yurtdışında yüksek lisans şartları: tek bir puan değil, bütün dosya. |
| 68 | P1 | `/universite/polonya/giris-sinavi/` | Polonya üniversite giriş sınavı: her üniversitenin kendi kuralı var. |
| 68 | P0 | `/work-and-travel/j1-vizesi/` | Work & Travel J-1 vizesi: sponsor, DS-2019 ve SEVIS birbirine bağlı. |
| 68 | P0 | `/yuksek-lisans/almanya/` | Almanya’da yüksek lisans: programı, dili ve takvimi birlikte planla. |
| 68 | P1 | `/yuksek-lisans/almanya/basvuru/` | Almanya’da yüksek lisans başvurusu: kanalı, belgeyi ve tarihi sırala |
| 68 | P1 | `/yuksek-lisans/en-iyi-ulkeler/` | Yurtdışında yüksek lisans için en iyi ülkeler: yedi ülke, dört ölçüt |
| 68 | P2 | `/yuksek-lisans/hollanda/` | Hollanda’da yüksek lisans: önkoşul dersler ve erken konaklama planı. |
| 67 | P0 | `/ulkeler/ucretsiz-universite-olan-ulkeler/` | Yurtdışında ücretsiz üniversite eğitimi veren ülkeler: koşullarıyla |
| 67 | P1 | `/universite/almanya/basvuru-belgeleri/` | Almanya üniversite başvurusu için gerekli belgeler: Türkiye listesi |
| 67 | P1 | `/universite/almanya/lise-mezunu/` | Lise mezunu Almanya’da üniversite okuyabilir mi? Diplomaya göre yol |
| 67 | P1 | `/universite/ingiltere/foundation/` | İngiltere foundation programı: geçiş şartları kabulden önce okunur. |
| 67 | P0 | `/universite/macaristan/tip/` | Macaristan’da tıp okumak: sınav, ücret ve takvim birlikte planlanır |
| 67 | P1 | `/universite/polonya/universiteler/` | Polonya üniversiteleri: büyük kurumlar, sıralama ve seçim ölçütleri |
| 67 | P0 | `/yuksek-lisans/almanya/fiyatlar/` | Almanya’da yüksek lisans ücretli mi? Eyalete ve okula göre değişir. |
| 67 | P2 | `/yuksek-lisans/avustralya/` | Avustralya’da yüksek lisans: program ile vize hikâyesi aynı olmalı. |
| 66 | P1 | `/rehber/yurtdisinda-eczacilik-okumak/` | Yurtdışında eczacılık okumak: önce sınavı, ücreti ve denkliği gör. |
| 66 | P0 | `/rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/` | Yurtdışında yüksek lisans nasıl yapılır: sekiz adımda yol haritası |
| 66 | P1 | `/ulkeler/yurtdisinda-en-ucuz-universite/` | Yurt dışında en ucuz üniversite: harçla değil toplam maliyetle bak |
| 66 | P2 | `/yaz-okulu/kanada/` | Kanada’da yaz okulu: güvenli şehirler, doğa ve çok kültürlü sınıf. |
| 65 | P0 | `/rehber/yurtdisinda-okumak-icin-yks-sart-mi/` | Yurtdışında okumak için YKS şart mı? Cevap ülkeye göre değişiyor. |
| 65 | P1 | `/universite/cekya/universiteler/` | Çekya üniversiteleri: büyük kurumlar, sıralama ve seçim ölçütleri |
| 65 | P1 | `/universite/italya/ingilizce-programlar/` | İtalya İngilizce üniversite: hangi alanlarda, hangi dil şartıyla? |
| 65 | P0 | `/universite/macaristan/stipendium-hungaricum/` | Stipendium Hungaricum: Macaristan devlet bursuna nasıl başvurulur |
| 65 | P1 | `/yuksek-lisans/amerika/basvuru/` | Amerika’da yüksek lisans başvurusu, tek form değil bir takvimdir. |
| 65 | P0 | `/yuksek-lisans/italya/` | İtalya’da yüksek lisans: programı, şartı ve takvimi birlikte oku. |
| 64 | P2 | `/sertifika/avustralya/` | Avustralya’da VET ve sertifika programları: kurumu önce doğrula. |
| 64 | P2 | `/sertifika/kanada/` | Kanada’da sertifika programları: kısa program, uzun vadeli plan. |
| 64 | P0 | `/ulkeler/almanya/` | Almanya üniversite danışmanlık: yolunu seç, belgeleri erken kur. |
| 64 | P1 | `/ulkeler/almanya/ogrenci-sigortasi/` | Almanya öğrenci sağlık sigortası: vize ve kayıt için ne gerekir? |
| 64 | P1 | `/ulkeler/polonya/burslar/` | Polonya bursu: hangi kapılar Türkiye’den açık, hangileri kapalı? |
| 64 | P1 | `/universite/polonya/ingilizce-hazirlik/` | Polonya İngilizce hazırlık: kursu bitirmek kabul demek değildir. |
| 64 | P2 | `/yaz-okulu/malta/` | Malta’da yaz okulu: ada ölçeğinde ders, deniz ve sosyal program. |
| 64 | P1 | `/yuksek-lisans/polonya/` | Polonya yüksek lisans: şartları ve başvuru adımlarını baştan gör |
| 64 | P1 | `/yuksek-lisans/ucretsiz/` | Yurtdışında yüksek lisans ücretsiz: hangi ülkede, hangi koşulla? |
| 63 | P1 | `/lise/ingiltere/` | İngiltere’de lise, üniversite yolunu A-Level ya da IB ile açar. |
| 63 | P0 | `/rehber/cocugumu-yurtdisinda-okutmak/` | Çocuğumu yurt dışında okutmak istiyorum: veli için yol haritası |
| 63 | P2 | `/rehber/mezuniyet-sonrasi-calisma-izni/` | Mezuniyet sonrası çalışma izni programa ve ülkeye göre değişir. |
| 63 | P1 | `/rehber/universite-basvuru-belgeleri/` | Üniversite başvuru belgeleri: eksiksiz, okunur ve doğru sırada. |
| 63 | P2 | `/sertifika/italya/` | İtalya’da sertifika programları: portföy, şehir ve alan seçimi. |
| 63 | P1 | `/universite/almanya/basvuru-takvimi/` | Almanya üniversite başvuru tarihleri: kış ve yaz dönemi takvimi |
| 63 | P1 | `/universite/almanya/devlet-universiteleri/` | Almanya devlet üniversiteleri: türler, örnekler ve başvuru yolu |
| 63 | P1 | `/universite/almanya/ozel-universiteler/` | Almanya’da özel üniversite fiyatları: resmî ücretle karşılaştır |
| 63 | P0 | `/universite/almanya/ucretsiz-universite/` | Almanya üniversite ücretsiz mi? Harç düşük, maliyet sıfır değil |
| 63 | P0 | `/universite/macaristan/fiyatlar/` | Macaristan üniversite fiyatları: ücret ve yaşam gideri birlikte |
| 63 | P1 | `/universite/polonya/dis-hekimligi/` | Polonya’da diş hekimliği okumak: program, giriş adımı ve ücret. |
| 63 | P0 | `/universite/polonya/fiyatlar/` | Polonya üniversite fiyatları: harç ve yaşam gideri ayrı okunur. |
| 62 | P0 | `/araclar/butce-hesaplama/` | Yurt dışında üniversite okumanın maliyeti: kalem kalem hesapla |
| 62 | P1 | `/ulkeler/italya/ogrenciyken-calismak/` | İtalya dil okulu çalışma izni: öğrenciyken ne kadar çalışılır? |
| 62 | P1 | `/ulkeler/macaristan/vize/` | Macaristan öğrenci vizesi: kabulden sonra dosyayı sırayla kur. |
| 62 | P1 | `/ulkeler/polonya/` | Polonya yurtdışı eğitim danışmanlığı: yolunu seç, takvimi kur. |
| 62 | P1 | `/universite/almanya/ingilizce-programlar/` | Almanya’da İngilizce lisans eğitimi: program bul, şartları oku |
| 62 | P0 | `/universite/almanya/nc-puani/` | Almanya’da NC puanı: geçmiş tablo fikir verir, garanti vermez. |
| 62 | P1 | `/universite/cekya/prag/` | Prag’da üniversite okumak: okul seçimi, kira ve öğrenci hayatı |
| 62 | P1 | `/universite/macaristan/dis-hekimligi/` | Macaristan’da diş hekimliği okumak: üniversite, sınav ve ücret |
| 62 | P1 | `/yuksek-lisans/almanya/ingilizce/` | Almanya İngilizce yüksek lisans: programı bul, dil şartını oku |
| 62 | P1 | `/yuksek-lisans/cekya/` | Çekya yüksek lisans: şartları ve başvuru adımlarını baştan gör |
| 62 | P1 | `/yuksek-lisans/macaristan/` | Macaristan yüksek lisans: İngilizce programlar ve başvuru yolu |
| 61 | P0 | `/araclar/uygunluk-kontrolu/` | Yurtdışı üniversite uygunluk kontrolü: hangi ülke bana uygun? |
| 61 | P2 | `/rehber/yok-denkligi/` | YÖK denkliği: diplomanın Türkiye’deki karşılığını baştan sor. |
| 61 | P2 | `/sinavlar/gre/` | GRE sınavı: girmeden önce programın isteyip istemediğine bak. |
| 61 | P1 | `/ulkeler/italya/burslar/` | İtalya burs imkanları: üç katmanı ayırt et, takvimi erken kur |
| 61 | P0 | `/ulkeler/italya/vize/` | İtalya öğrenci vizesi: ön kayıtla başla, dosyayı sırayla kur. |
| 61 | P1 | `/universite/cekya/fiyatlar/` | Çekya üniversite fiyatları: harç ve yaşam gideri ayrı okunur. |
| 61 | P1 | `/universite/cekya/tip/` | Çekya’da tıp okumak: sınav, takvim ve ücret baştan planlanır. |
| 61 | P2 | `/universite/hollanda/` | Hollanda üniversite başvurusu: doğru kurum türü, işin yarısı. |
| 61 | P1 | `/universite/italya/torino/` | Torino üniversitesi bölümleri: UniTo ve Politecnico di Torino |
| 61 | P0 | `/universite/polonya/tip/` | Polonya’da tıp okumak: giriş adımı ve bütçe baştan planlanır. |
| 61 | P1 | `/yuksek-lisans/mba/` | Yurtdışı MBA: İngiltere ve Amerika’da yolu seç, kalemleri gör |
| 60 | P1 | `/dil-okullari/ingiltere/manchester/` | Manchester dil okulu: kurs süresi, seviye şartı ve konaklama |
| 60 | P1 | `/rehber/yurtdisi-universite-burslari/` | Yurtdışı bursları: kim veriyor, ne karşılıyor, nasıl alınır? |
| 60 | P2 | `/sertifika/amerika/` | Amerika’da sertifika programları: adından çok statüsüne bak. |
| 60 | P1 | `/ulkeler/almanya/ogrenciyken-calismak/` | Almanya dil okulu çalışma izni var mı? Saat ve gün sınırları |
| 60 | P0 | `/ulkeler/almanya/vize/` | Almanya öğrenci vizesi: kabulden sonra dosyayı eksiksiz kur. |
| 60 | P1 | `/ulkeler/cekya/` | Çekya yurtdışı eğitim danışmanlığı: yolunu seç, takvimi kur. |
| 60 | P0 | `/ulkeler/okumak-icin-en-iyi-ulkeler/` | Yurtdışında okumak için en iyi ülkeler: yedi ülke, tek tablo |
| 60 | P0 | `/universite/ingiltere/ucas/` | UCAS başvurusu: tarihleri, tercihleri ve statement’ı planla. |
| 60 | P1 | `/universite/italya/en-iyi-universiteler/` | İtalya üniversite sıralaması: QS 2027’de hangi okul kaçıncı? |
| 60 | P1 | `/universite/macaristan/giris-sinavi/` | Macaristan üniversite giriş sınavı: format, konu ve hazırlık |
| 60 | P1 | `/universite/macaristan/hazirlik-yili/` | Macaristan İngilizce hazırlık yılı: kime uygun, nasıl işler? |
| 60 | P0 | `/yuksek-lisans/almanya/sartlar/` | Almanya’da yüksek lisans şartları: ortalama, dil ve belgeler |
| 60 | P1 | `/yuksek-lisans/burslar/` | Yurtdışında yüksek lisans bursu: kurumlar, şartlar ve takvim |
| 59 | P0 | `/dil-okullari/amerika/` | Amerika dil okulu: statüyü ve akreditasyonu önce kontrol et |
| 59 | P2 | `/lise/kanada/` | Kanada’da lise: eyalet, okul ve konaklama birlikte seçilir. |
| 59 | P2 | `/lise/yatili-okullar/` | Yurtdışında yatılı lise: okuldan önce günün tamamına bakın. |
| 59 | P0 | `/sinavlar/imat/` | IMAT: İtalya’da İngilizce tıp ve diş hekimliği giriş sınavı |
| 59 | P0 | `/ulkeler/` | Yurtdışında okunacak ülkeler: her ülke için ayrı bir rehber |
| 59 | P1 | `/ulkeler/polonya/vize/` | Polonya öğrenci vizesi: kabulden sonra dosyayı sırayla kur. |
| 59 | P0 | `/universite/almanya/basvuru/` | Almanya üniversite başvuru: kanalı seç, dosyayı sırayla kur |
| 59 | P0 | `/universite/almanya/sartlar/` | Almanya’da üniversite okuma şartları: diploma, dil ve belge |
| 59 | P1 | `/universite/almanya/tip/` | Almanya’da tıp okumak ne kadar? Maliyet, başvuru ve Almanca |
| 59 | P0 | `/universite/cekya/` | Çekya’da üniversite okumak: iki yol var, ücret farkı büyük. |
| 59 | P0 | `/universite/ingiltere/` | İngiltere’de üniversite okumak: yolu ve takvimi baştan kur. |
| 59 | P1 | `/universite/italya/basvuru-takvimi/` | İtalya’da üniversite başvuru tarihleri: 2027/28 için takvim |
| 59 | P1 | `/universite/italya/padova/` | Padova üniversitesi bölümleri: programlar, ücret ve başvuru |
| 59 | P0 | `/yuksek-lisans/ingiltere/basvuru/` | İngiltere yüksek lisans başvurusu: belgeden CAS’a adım adım |
| 59 | P1 | `/yuksek-lisans/maliyetler/` | Yurtdışında yüksek lisans ne kadara mal olur? Kalemleri gör |
| 58 | P0 | `/dil-okullari/ingiltere/fiyatlar/` | İngiltere dil okulu fiyatları: hangi kalem ne kadar tutar? |
| 58 | P2 | `/dil-okullari/kurslar/birebir/` | Birebir İngilizce dersi ve mini grup: net hedefle verimli. |
| 58 | P1 | `/lise/` | Yurtdışında lise: üniversite yolunu erkenden çizen yıllar. |
| 58 | P2 | `/rehber/yurtdisi-universite-basvurusu/` | Yurtdışı üniversite başvurusu, bir yol haritasıyla başlar. |
| 58 | P2 | `/sertifika/` | Yurtdışında sertifika programları: kısa program, net süre. |
| 58 | P2 | `/sinavlar/gmat/` | GMAT sınavı: skor için değil, başvuru hikâyen için planla. |
| 58 | P0 | `/ulkeler/italya/codice-fiscale/` | Codice fiscale nasıl alınır: öğrenci için sıra ve belgeler |
| 58 | P1 | `/universite/almanya/bremen/` | Bremen üniversitesi: devlet, FH ve Constructor seçenekleri |
| 58 | P1 | `/universite/italya/bologna/` | Bologna üniversitesi bölümleri: programlar, ücret ve giriş |
| 58 | P0 | `/universite/italya/dsu-bursu/` | İtalya DSU bursu: ihtimali hesaba kat, kararı ona bağlama. |
| 58 | P0 | `/work-and-travel/is-alanlari/` | Work & Travel iş alanları: rol, vardiya ve gelir birlikte. |
| 58 | P1 | `/yuksek-lisans/italya/psikoloji/` | İtalya psikoloji yüksek lisans ücretleri ve kabul şartları |
| 57 | P2 | `/dil-okullari/guney-afrika/` | Güney Afrika’da dil okulu: İngilizce, şehre göre seçilir. |
| 57 | P1 | `/rehber/almanya-veli-rehberi/` | Çocuğumu Almanya’da okutmak istiyorum: nereden başlamalı? |
| 57 | P1 | `/ulkeler/cekya/vize/` | Çekya öğrenci vizesi: kabulden sonra dosyayı sırayla kur. |
| 57 | P1 | `/universite/almanya/bolumler/` | Almanya’da hangi üniversite bölümleri var, nasıl seçilir? |
| 57 | P1 | `/universite/almanya/dortmund/` | Dortmund üniversitesi: TU Dortmund, FH ve başvuru takvimi |
| 57 | P1 | `/universite/almanya/muhendislik/` | Almanya’da mühendislik okumak: önce doğru okul türünü seç |
| 57 | P1 | `/universite/almanya/studienkolleg-giris-sinavi/` | Studienkolleg sınavı: giriş testi ve Feststellungsprüfung |
| 57 | P1 | `/universite/italya/bolumler/` | İtalya lisans bölümleri: önce alanını, sonra sınavını seç |
| 57 | P2 | `/yaz-okulu/irlanda/` | İrlanda’da yaz okulu: samimi sınıflar, doğa ve İngilizce. |
| 57 | P1 | `/yaz-okulu/veli-rehberi/` | Yaz okulu veli rehberi: güvenlik, korkutmadan ve tek tek. |
| 57 | P0 | `/yuksek-lisans/ingiltere/` | İngiltere yüksek lisans: 1 yıllık master neyi değiştirir? |
| 57 | P1 | `/yuksek-lisans/ingiltere/chevening-bursu/` | Chevening bursu: kimler başvurabilir, takvim nasıl işler? |
| 57 | P2 | `/yuksek-lisans/irlanda/` | İrlanda’da yüksek lisans: tek yıllık master, hızlı tempo. |
| 56 | P1 | `/dil-okullari/almanya/berlin/` | Berlin dil okulu: yoğun Almanca kursu ve oturum şartları |
| 56 | P1 | `/dil-okullari/amerika/new-york/` | New York dil okulu: kampüs programı mı bağımsız okul mu? |
| 56 | P1 | `/rehber/italya-ogrenci-vizesi-hesapta-para/` | İtalya öğrenci vizesi için hesapta ne kadar para olmalı? |
| 56 | P2 | `/sinavlar/` | Yurtdışı sınav hazırlığı: hangi sınav, hangi hedef için? |
| 56 | P1 | `/sinavlar/ielts/` | IELTS nedir? Yurtdışında okumadan önce bilmen gerekenler |
| 56 | P1 | `/ulkeler/macaristan/` | Macaristan eğitim danışmanlığı: yolunu seç, takvimi kur. |
| 56 | P1 | `/universite/` | Yurtdışında üniversite: ülkeni ve bölümünü birlikte seç. |
| 56 | P1 | `/universite/macaristan/budapeste/` | Budapeşte’de üniversite okumak: okullar, kira ve başvuru |
| 56 | P1 | `/universite/macaristan/debrecen/` | Debrecen’de üniversite okumak: programlar, ücret ve yurt |
| 56 | P1 | `/universite/macaristan/szeged/` | Szeged’de üniversite okumak: fakülteler, başvuru ve burs |
| 55 | P1 | `/dil-okullari/almanya/munih/` | Münih dil okulu: yoğun Almanca kursu ve oturum şartları |
| 55 | P2 | `/dil-okullari/avustralya/` | Avustralya’da dil okulu: İngilizce, akredite okullarda. |
| 55 | P2 | `/dil-okullari/dubai/` | Dubai’de dil okulu: çok kültürlü bir ortamda İngilizce. |
| 55 | P1 | `/rehber/ib-a-level-ap-karsilastirma/` | IB, A-Level ve AP karşılaştırması: hangisi senin yolun? |
| 55 | P2 | `/rehber/yurtdisi-lise-secimi/` | Yurtdışında lise seçimi, “en iyi okul” aramak değildir. |
| 55 | P1 | `/universite/almanya/en-iyi-universiteler/` | Almanya en iyi üniversiteler: sıralamayı kaynağıyla oku |
| 55 | P0 | `/universite/italya/` | İtalya’da üniversite okumak: önce bölümün sınavına bak. |
| 55 | P1 | `/universite/italya/ozel-universiteler/` | İtalya’da özel üniversite fiyatları: devletle farkı ne? |
| 55 | P0 | `/universite/italya/ucretsiz-universite/` | İtalya ücretsiz üniversite: harç sıfır değil, plan şart |
| 55 | P1 | `/universite/macaristan/pecs/` | Pécs’te üniversite okumak: programlar, hazırlık ve yurt |
| 55 | P2 | `/work-and-study/sartlar/` | Work & Study başvurusunda dosyanın tutarlı olması şart. |
| 55 | P0 | `/work-and-travel/` | Work & Travel nedir? Tatile benzer, ama bir programdır. |
| 55 | P0 | `/work-and-travel/sartlar/` | Work & Travel’a uygun muyum? Şartları tek tek okuyalım. |
| 55 | P1 | `/yuksek-lisans/` | Yurtdışında yüksek lisans: başvurunu bir hikâyeyle kur. |
| 54 | P0 | `/dil-okullari/irlanda/fiyatlar/` | İrlanda’da dil okulu fiyatları: toplam ne kadar tutar? |
| 54 | P1 | `/lise/ingiltere/a-level/` | A Level nedir? Not sistemi ve ders seçimi tek rehberde |
| 54 | P2 | `/lise/isvicre/` | İsviçre’de lise: güvenli kampüs, dikkatli seçim ister. |
| 54 | P2 | `/rehber/dil-okulu-suresi/` | Dil okulu süresi: kaç hafta, hedefine göre belirlenir. |
| 54 | P1 | `/rehber/italya-ogrenci-vizesi-evraklari/` | İtalya öğrenci vizesi için gerekli evraklar: tam liste |
| 54 | P1 | `/rehber/yurtdisinda-dis-hekimligi-okumak/` | Yurtdışında diş hekimliği okumak: sınav, süre ve ücret |
| 54 | P1 | `/sinavlar/sat/` | SAT sınavı nedir? Dijital format, puan ve ACT ile fark |
| 54 | P1 | `/ulkeler/almanya/burslar/` | Almanya bursları: DAAD ve DAAD-TEV bursu nasıl alınır? |
| 54 | P0 | `/ulkeler/almanya/yasam-maliyeti/` | Almanya yaşam maliyeti: aylık bütçeyi kalem kalem kur. |
| 54 | P1 | `/universite/almanya/sartli-kabul/` | Almanya şartlı kabul: koşulu bil, takvimi ona göre kur |
| 54 | P0 | `/universite/italya/dov-cimea/` | İtalya DoV belgesi ve CIMEA: hangisi ne zaman istenir? |
| 54 | P0 | `/universite/italya/tip/` | İtalya’da tıp okumak: önce sınavı ve takvimi netleştir |
| 54 | P2 | `/yuksek-lisans/dil-hazirlik/` | Yüksek lisans öncesi dil hazırlık, skordan fazlasıdır. |
| 53 | P1 | `/dil-okullari/italya/` | İtalya dil okulu: kursu, şehri ve vizeyi birlikte seç |
| 53 | P0 | `/dil-okullari/kanada/fiyatlar/` | Kanada’da dil okulu fiyatları: toplam ne kadar tutar? |
| 53 | P2 | `/dil-okullari/kurslar/genel-ingilizce/` | Genel İngilizce kursu, seviyene göre tempoyla başlar. |
| 53 | P2 | `/ulkeler/kanada/` | Kanada’da eğitim: eyalet ve program birlikte seçilir. |
| 53 | P2 | `/work-and-study/dubai/` | Dubai’de Work & Study: kurum ve izin birlikte okunur. |
| 53 | P0 | `/yuksek-lisans/amerika/` | Amerika’da yüksek lisans: ABD master bir proje olsun. |
| 52 | P1 | `/dil-okullari/almanya/fiyatlar/` | Almanya dil okulu fiyatları: bütçeyi kalem kalem kur |
| 52 | P0 | `/dil-okullari/amerika/fiyatlar/` | Amerika dil okulu fiyatları: teklifi kalem kalem oku |
| 52 | P2 | `/dil-okullari/irlanda/` | İrlanda’da dil okulu: kampüs şehirlerinde İngilizce. |
| 52 | P0 | `/dil-okullari/malta/fiyatlar/` | Malta’da dil okulu fiyatları: toplam ne kadar tutar? |
| 52 | P0 | `/rehber/` | Yurtdışında okumak rehberi: karardan varışa her adım |
| 52 | P1 | `/sinavlar/toefl/` | TOEFL hazırlık: TOEFL iBT nedir, IELTS’ten farkı ne? |
| 52 | P1 | `/ulkeler/almanya/dil-kursu-vizesi/` | Almanya dil kursu vizesi: kurs, mali kanıt, sigorta. |
| 52 | P1 | `/ulkeler/amerika/yasam-maliyeti/` | Amerika’da yaşam maliyeti: bütçeyi okul türüyle kur. |
| 52 | P0 | `/ulkeler/ingiltere/` | İngiltere’de eğitim: önce programı, sonra şehri seç. |
| 52 | P0 | `/ulkeler/ingiltere/vize/` | İngiltere öğrenci vizesi: CAS, mali kanıt ve takvim. |
| 52 | P1 | `/ulkeler/ingiltere/yasam-maliyeti/` | İngiltere’de yaşam maliyeti: bütçeyi şehre göre kur. |
| 52 | P0 | `/ulkeler/italya/` | İtalya eğitim danışmanlığı: yolunu seç, takvimi kur. |
| 52 | P0 | `/ulkeler/italya/yasam-maliyeti/` | İtalya yaşam maliyeti: bütçeyi şehirle birlikte kur. |
| 52 | P1 | `/universite/italya/muhendislik/` | İtalya’da mühendislik okumak: hangi test, hangi dil? |
| 51 | P1 | `/rehber/italya-ogrenci-vizesi-randevusu/` | İtalya öğrenci vizesi randevu: sıra ve son tarihler |
| 51 | P0 | `/ulkeler/almanya/bloke-hesap/` | Bloke hesap Almanya: tutar, açılış ve çekim kuralı. |
| 51 | P1 | `/universite/italya/milano/` | Politecnico di Milano bölümleri ve Milano’da okumak |
| 51 | P1 | `/universite/italya/mimarlik/` | İtalya’da mimarlık okumak: giriş testi ve dil şartı |
| 51 | P1 | `/universite/macaristan/universiteler/` | Macaristan üniversiteleri: şehir şehir okul rehberi |
| 51 | P0 | `/work-and-travel/basvuru-takvimi/` | Work & Travel başvuru takvimi: hangi adım ne zaman? |
| 51 | P1 | `/yaz-okulu/amerika/` | Amerika yaz kampı: kampüs, spor ve yoğun İngilizce. |
| 50 | P0 | `/araclar/nc-hesaplama/` | Almanya NC hesaplama: notunu Alman sistemine çevir |
| 50 | P0 | `/ofisler/` | 6 şehirde ofisimiz var, istersen online görüşürüz. |
| 50 | P0 | `/ofisler/istanbul/` | İstanbul ofisinde yüz yüze ya da online görüşelim. |
| 50 | P2 | `/rehber/dil-okulu-konaklama/` | Dil okulu konaklama: nerede kalacağını baştan seç. |
| 50 | P2 | `/rehber/dil-okulu-secimi/` | Dil okulu seçimi: fiyata değil, hedefine göre seç. |
| 50 | P2 | `/sertifika/irlanda/` | İrlanda’da sertifika: PLC’den mesleki programlara. |
| 50 | P0 | `/sinavlar/tolc-cent-s/` | TOLC sınavı nedir? CEnT-S ile birlikte kısa rehber |
| 50 | P0 | `/ulkeler/amerika/vize/` | F-1 vizesi: önce kabul, sonra I-20, sonra görüşme. |
| 50 | P1 | `/universite/almanya/psikoloji/` | Almanya’da psikoloji okumak: önce dil ve kontenjan |
| 50 | P0 | `/universite/almanya/studienkolleg/` | Studienkolleg nedir? Süre, kurs türleri ve şartlar |
| 50 | P0 | `/universite/amerika/` | Amerika’da üniversite okumak: tek formdan fazlası. |
| 50 | P1 | `/universite/polonya/varsova/` | Varşova’da üniversite okumak: okul seçimi ve yaşam |
| 50 | P2 | `/work-and-study/irlanda/` | İrlanda’da Work & Study: Dublin’in ötesine de bak. |
| 50 | P2 | `/work-and-study/malta/` | Malta’da Work & Study: küçük adanın gerçekleriyle. |
| 49 | P2 | `/dil-okullari/` | Yurtdışı dil okulu: dili konuşulduğu yerde öğren. |
| 49 | P1 | `/dil-okullari/italya/fiyatlar/` | İtalya dil okulu fiyatları: kursu kalem kalem oku |
| 49 | P2 | `/dil-okullari/kurslar/is-ingilizcesi/` | İş İngilizcesi kursu: toplantıdan mülakata kadar. |
| 49 | P0 | `/ofisler/antalya/` | Antalya ofisinde yüz yüze ya da online görüşelim. |
| 49 | P0 | `/ulkeler/almanya-mi-italya-mi/` | Almanya mı İtalya mı: hangisi senin planına uyar? |
| 49 | P1 | `/universite/italya/roma/` | Sapienza üniversitesi bölümleri ve Roma’da okumak |
| 49 | P1 | `/universite/polonya/krakow/` | Krakov’da üniversite okumak: okul seçimi ve yaşam |
| 48 | P2 | `/dil-okullari/irlanda/dublin/` | Dublin’de dil okulu, yoğun bir öğrenci şehrinde. |
| 48 | P1 | `/lise/amerika/` | Amerika lise: okul türü F-1 kurallarını belirler |
| 48 | P0 | `/ofisler/ankara/` | Ankara ofisinde yüz yüze ya da online görüşelim. |
| 48 | P0 | `/universite/italya/isee-parificato/` | ISEE parificato nedir ve hangi belgeler gerekir? |
| 48 | P1 | `/yaz-okulu/ingiltere/` | İngiltere yaz okulu: dil de kültür de bir arada. |
| 47 | P0 | `/dil-okullari/almanya/` | Almanya dil okulu: önce hedefi, sonra şehri seç |
| 47 | P1 | `/dil-okullari/almanya/sartlar/` | Almanya dil okulu şartları: kurs, belge ve para |
| 47 | P2 | `/dil-okullari/ispanya/` | İspanya’da dil okulu, iklim ve tempoyla başlar. |
| 47 | P0 | `/dil-okullari/malta/` | Malta’da dil okulu: İngilizce, deniz kenarında. |
| 47 | P0 | `/ofisler/adana/` | Adana ofisinde yüz yüze ya da online görüşelim. |
| 47 | P0 | `/ofisler/bursa/` | Bursa ofisinde yüz yüze ya da online görüşelim. |
| 47 | P0 | `/ofisler/izmir/` | İzmir ofisinde yüz yüze ya da online görüşelim. |
| 47 | P1 | `/sinavlar/telc/` | telc: Almanca B1, B2 ve C1 Hochschule sınavları |
| 47 | P1 | `/sinavlar/testdaf-dsh/` | TestDaF: Almanca üniversite sınavı nasıl işler? |
| 47 | P0 | `/universite/almanya/uni-assist/` | Uni assist nedir? Başvuru, VPD ve ücret rehberi |
| 47 | P1 | `/yaz-okulu/` | Yurtdışında yaz okulu: kısa sürede doğru seçim. |
| 46 | P2 | `/dil-okullari/fransa/` | Fransa’da dil okulu, şehir ve tempo seçimidir. |
| 46 | P0 | `/dil-okullari/ingiltere/londra/` | Londra’da dil okulu, bölge ve ulaşımla başlar. |
| 46 | P2 | `/work-and-study/kanada/` | Kanada’da Work & Study: önce programı doğrula. |
