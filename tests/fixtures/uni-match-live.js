// Oracle for tests/wp15-tools.test.ts: the pure rule functions of the LIVE UniMatchTool island,
// copied verbatim (prettier-formatted, renamed exports appended) from
// https://campusglobal.com.tr/_astro/UniMatchTool.BwbrVygQ.js as fetched on 2026-11-04.
// The code below is the live code; only the export line at the end was added and the one em-dash
// in a fallback label of summarize() became a hyphen (house rule).
// The React view, the webhook and the popup are not part of this file.
const Ee = [
    {
      name: "Almanya",
      flag: "🇩🇪",
      req_yks: "yerlesti",
      min_budget: 12e3,
      max_budget: 2e4,
      desc: "Dil ve puan şartsız şartlı kabul imkanı. Eğitim süresince haftada 20 saat çalışma hakkı. Mezuniyet sonrası 18 ay iş arama izni. Devlet üniversitelerinde ücretsiz eğitim.",
    },
    {
      name: "İngiltere",
      flag: "🇬🇧",
      req_yks: "yok",
      min_budget: 35e3,
      max_budget: 999999,
      desc: "Dünyanın en iyi üniversitelerinde prestijli eğitim. Eğitim süresince yarı zamanlı çalışma hakkı. Mezuniyet sonrası 2 yıl tam zamanlı çalışma izni (Graduate Route).",
    },
    {
      name: "İtalya",
      flag: "🇮🇹",
      req_yks: "baraj",
      min_budget: 1e4,
      max_budget: 2e4,
      desc: "Devlet destekli bölgesel burslar (DSU) ile ücretsiz eğitim ve yıllık cep harçlığı alma şansı. Mezuniyet sonrası 1 yıl iş arama izni ve uygun yaşam maliyetleri.",
    },
    {
      name: "Polonya",
      flag: "🇵🇱",
      req_yks: "yok",
      min_budget: 8e3,
      max_budget: 15e3,
      desc: "Avrupa'nın en ekonomik yaşam ve eğitim seçenekleri. Mezuniyet sonrası tüm AB'de geçerli Mavi Diploma ve doğrudan tam zamanlı çalışma izni.",
    },
    {
      name: "Hollanda",
      flag: "🇳🇱",
      req_yks: "yok",
      min_budget: 2e4,
      max_budget: 4e4,
      desc: "Çok uluslu şirketlerin merkezlerinde global kariyer ve staj fırsatları. Mezuniyet sonrası 1 yıl iş arama ve çalışma izni (Search Year). Avrupa'nın en yüksek İngilizce konuşulma oranı.",
    },
    {
      name: "Amerika",
      flag: "🇺🇸",
      req_yks: "yok",
      min_budget: 38e3,
      max_budget: 999999,
      desc: "Eğitim sırasında üniversite içi çalışma imkanı ve (CPT) maaşlı staj fırsatları. Mezuniyet sonrası (OPT) ile 1 ila 3 yıl arası tam zamanlı çalışma izni.",
    },
    {
      name: "Kanada",
      flag: "🇨🇦",
      req_yks: "yok",
      min_budget: 48e3,
      max_budget: 999999,
      desc: "Co-op programları sayesinde eğitim alırken maaşlı staj yapma imkanı. Mezuniyet sonrası 3 yıla kadar çalışma izni (PGWP) ve sonrasında göçmenlik (PR) kolaylığı.",
    },
    {
      name: "Macaristan",
      flag: "🇭🇺",
      req_yks: "yok",
      min_budget: 11e3,
      max_budget: 2e4,
      desc: "Stipendium Hungaricum devlet bursu ile ücretsiz eğitim, konaklama ve aylık harçlık imkanı. Mezuniyet sonrası 9 ay iş arama vizesi.",
    },
    {
      name: "Çekya",
      flag: "🇨🇿",
      req_yks: "yok",
      min_budget: 1e4,
      max_budget: 2e4,
      desc: "Çekçe dilinde eğitim alınması durumunda tamamen ücretsiz üniversite imkanı. Avrupa'nın tam merkezinde düşük işsizlik oranı ile kolay kariyer başlangıcı.",
    },
    {
      name: "Avustralya",
      flag: "🇦🇺",
      req_yks: "yok",
      min_budget: 6e4,
      max_budget: 999999,
      desc: "Eğitim süresince yüksek asgari ücretle iki haftada 48 saat çalışma hakkı. Mezuniyet sonrası 2 ila 4 yıl arası çalışma izni ve yüksek göçmenlik şansı.",
    },
    {
      name: "Fransa",
      flag: "🇫🇷",
      req_yks: "yerlesti",
      min_budget: 12e3,
      max_budget: 2e4,
      desc: "Devlet tarafından sağlanan aylık kira yardımı (CAF) ve öğrenci destekleri. Devlet okullarında düşük harç ücretleri. Mezuniyet sonrası 1 yıl iş arama izni.",
    },
    {
      name: "Güney Kore",
      flag: "🇰🇷",
      req_yks: "yok",
      min_budget: 14e3,
      max_budget: 25e3,
      desc: "Global Korea Scholarship (GKS) ile %100 eğitim bursu ve aylık maaş desteği. Mezuniyet sonrası (D-10) iş arama vizesi ile teknoloji devlerinde kariyer imkanı.",
    },
    {
      name: "İrlanda",
      flag: "🇮🇪",
      req_yks: "yok",
      min_budget: 27e3,
      max_budget: 45e3,
      desc: "Google, Apple ve Microsoft gibi teknoloji devlerinin Avrupa merkezinde eğitim. Eğitim sırasında çalışma hakkı ve mezuniyet sonrası tam zamanlı çalışma izni.",
    },
    {
      name: "İspanya",
      flag: "🇪🇸",
      req_yks: "yok",
      min_budget: 11e3,
      max_budget: 2e4,
      desc: "Akdeniz kültürü ile kolay sosyal adaptasyon. Dünyada 500 milyondan fazla kişinin konuştuğu İspanyolcayı yerinde öğrenme avantajı ve mezuniyet sonrası iş arama vizesi.",
    },
    {
      name: "Letonya",
      flag: "🇱🇻",
      req_yks: "yok",
      min_budget: 11e3,
      max_budget: 18e3,
      desc: "Diğer Avrupa ülkelerine göre çok daha hızlı ve kolay vize/oturum süreçleri. Uygun bütçeyle Mavi Diploma sahibi olma ve Avrupa'da serbest dolaşım hakkı.",
    },
    {
      name: "Litvanya",
      flag: "🇱🇹",
      req_yks: "yok",
      min_budget: 8500,
      max_budget: 15e3,
      desc: "Hızla büyüyen IT ve bilişim sektörü sayesinde mezuniyet sonrası kolay iş bulma avantajı. Mezuniyet sonrası 1 yıl iş arama izni ve ekonomik yaşam şartları.",
    },
    {
      name: "Rusya",
      flag: "🇷🇺",
      req_yks: "yok",
      min_budget: 6e3,
      max_budget: 12e3,
      desc: "Mühendislik, tıp ve havacılık gibi alanlarda dünya çapında köklü eğitim. Üniversite bünyesindeki hazırlık sınıflarında (Podfak) sıfırdan Rusça öğrenme imkanı.",
    },
    {
      name: "Ukrayna",
      flag: "🇺🇦",
      req_yks: "yok",
      min_budget: 0,
      max_budget: 1e4,
      desc: "Sınavsız ve şartsız üniversite kabul imkanı. Oldukça uygun maliyetli eğitim seçenekleri.",
    },
  ],
  Le = [
    {
      name: "Almanya",
      flag: "🇩🇪",
      min_budget: 15e3,
      max_budget: 2e4,
      desc: "İngilizce veya Almanca ücretsiz yüksek lisans programları. Haftada 20 saat çalışma hakkı. Mezuniyet sonrası 18 ay iş arama izni.",
    },
    {
      name: "Amerika",
      flag: "🇺🇸",
      min_budget: 47e3,
      max_budget: 999999,
      desc: "Asistanlık (Teaching/Research Assistantship) başvuruları ile burs imkanları. Mezuniyet sonrası (OPT) ile 1 ila 3 yıl arası tam zamanlı çalışma izni.",
    },
    {
      name: "İngiltere",
      flag: "🇬🇧",
      min_budget: 39e3,
      max_budget: 999999,
      desc: "Yüksek lisans programlarının 1 yıl sürmesiyle zamandan ve yaşam maliyetinden tasarruf. Mezuniyet sonrası 2 yıl tam zamanlı çalışma izni (Graduate Route).",
    },
    {
      name: "Kanada",
      flag: "🇨🇦",
      min_budget: 27e3,
      max_budget: 999999,
      desc: "Eğitim süresince çalışma hakkı. Mezuniyet sonrası 3 yıla kadar çalışma izni (PGWP) ve Master mezunlarına özel göçmenlik (PR) kolaylığı.",
    },
    {
      name: "Hollanda",
      flag: "🇳🇱",
      min_budget: 3e4,
      max_budget: 999999,
      desc: "Global şirketlerde kariyer fırsatları. Mezuniyet sonrası 1 yıl iş arama ve çalışma izni (Search Year). Avrupa'nın en yüksek İngilizce konuşulma oranı.",
    },
    {
      name: "İrlanda",
      flag: "🇮🇪",
      min_budget: 27500,
      max_budget: 999999,
      desc: "Avrupa'nın teknoloji üssü. 1 yıllık yoğun yüksek lisans programları sayesinde hızlı mezuniyet ve sonrasında 2 yıl tam zamanlı çalışma izni.",
    },
    {
      name: "Avustralya",
      flag: "🇦🇺",
      min_budget: 34500,
      max_budget: 999999,
      desc: "Eğitim süresince iki haftada 48 saat çalışma hakkı. Master mezunlarına özel mezuniyet sonrası 3 yıla varan çalışma izni ve yüksek göçmenlik şansı.",
    },
    {
      name: "Fransa",
      flag: "🇫🇷",
      min_budget: 12500,
      max_budget: 2e4,
      desc: "Master mezunlarına özel 1 yıl (APS) iş arama izni. Devlet tarafından sağlanan aylık kira yardımı (CAF). Çok düşük okul harç ücretleri.",
    },
    {
      name: "İtalya",
      flag: "🇮🇹",
      min_budget: 1e4,
      max_budget: 2e4,
      desc: "Devlet destekli bölgesel burslar (DSU) ile okul harcından muafiyet ve nakit cep harçlığı fırsatı. Mezuniyet sonrası 1 yıl iş arama izni.",
    },
    {
      name: "İspanya",
      flag: "🇪🇸",
      min_budget: 12500,
      max_budget: 2e4,
      desc: "1 yıl süren yoğun yüksek lisans programları (Master's Degree). Mezuniyet sonrası 1 yıl süreli iş arama vizesi imkanı. Dünyanın en popüler dillerinden birini öğrenme şansı.",
    },
    {
      name: "Polonya",
      flag: "🇵🇱",
      min_budget: 8e3,
      max_budget: 15e3,
      desc: "Ekonomik eğitim maliyetleri ve uluslararası geçerliliği olan prestijli üniversiteler. Mezuniyet sonrası doğrudan tam zamanlı çalışma izni.",
    },
    {
      name: "Çekya",
      flag: "🇨🇿",
      min_budget: 9e3,
      max_budget: 2e4,
      desc: "Çekçe eğitimde tamamen ücretsiz okuma fırsatı. Avrupa'nın en düşük işsizlik oranına sahip ülkelerinden birinde kolayca işe başlama avantajı.",
    },
    {
      name: "Macaristan",
      flag: "🇭🇺",
      min_budget: 9e3,
      max_budget: 2e4,
      desc: "Stipendium Hungaricum bursu kazanılırsa ücretsiz eğitim, konaklama ve nakit destek. Mezuniyet sonrasında 9 ay iş arama izni.",
    },
    {
      name: "Güney Kore",
      flag: "🇰🇷",
      min_budget: 19e3,
      max_budget: 3e4,
      desc: "Global Korea Scholarship (GKS) ile %100 devlet burslu yüksek lisans fırsatı. D-10 iş arama vizesi ile global markalarda kariyer şansı.",
    },
    {
      name: "Letonya",
      flag: "🇱🇻",
      min_budget: 7e3,
      max_budget: 15e3,
      desc: "Kabul ve vize süreçleri diğer AB ülkelerine göre çok daha hızlıdır. Uygun yaşam ve eğitim maliyeti ile Avrupa diplomasına (Mavi Diploma) sahip olma imkanı.",
    },
    {
      name: "Litvanya",
      flag: "🇱🇹",
      min_budget: 8e3,
      max_budget: 15e3,
      desc: "Hızla gelişen start-up ve IT sektörü. Eğitim bittikten sonra 1 yıl iş arama izni ve AB genelinde çalışma ve yaşama kapılarının açılması.",
    },
    {
      name: "Rusya",
      flag: "🇷🇺",
      min_budget: 5200,
      max_budget: 1e4,
      desc: "Rusya devlet burslarına başvuru fırsatı. Özellikle temel bilimler ve mühendislikte çok köklü üniversiteler. Hazırlık sınıfları ile yeni bir dil öğrenme imkanı.",
    },
    {
      name: "Ukrayna",
      flag: "🇺🇦",
      min_budget: 3800,
      max_budget: 8e3,
      desc: "Sınavsız üniversite kabul imkanı. Çok ekonomik eğitim alternatifleri.",
    },
  ],
  oe = [
    "Almanya",
    "İtalya",
    "İngiltere",
    "Amerika",
    "Çekya",
    "Polonya",
    "İspanya",
    "Hollanda",
    "Macaristan",
    "İrlanda",
    "Avustralya",
    "Kanada",
    "Fransa",
    "Güney Kore",
    "Letonya",
    "Litvanya",
    "Rusya",
    "Ukrayna",
  ],
  U = [
    "lisans_okuyor",
    "lisans_mezunu",
    "on_lisans_mezunu",
    "on_lisans_okuyor",
  ],
  Te = [
    "Almanya",
    "Amerika",
    "İngiltere",
    "Kanada",
    "Hollanda",
    "İrlanda",
    "Avustralya",
    "Fransa",
    "İtalya",
    "İspanya",
    "Çekya",
    "Güney Kore",
  ],
  Me = ["Kanada", "Güney Kore"],
  W = [
    { value: "lise_okuyor", label: "Lise okuyorum" },
    { value: "lise_mezunu_yks_var", label: "Lise mezunuyum (YKS'ye girdim)" },
    { value: "lise_mezunu_yks_yok", label: "Lise mezunuyum (YKS'ye girmedim)" },
    { value: "on_lisans_okuyor", label: "Ön lisans okuyorum" },
    { value: "on_lisans_mezunu", label: "Ön lisans mezunuyum" },
    { value: "lisans_okuyor", label: "Lisans okuyorum" },
    { value: "lisans_mezunu", label: "Lisans mezunuyum" },
  ],
  X = [
    { value: "yerlesti", label: "4 yıllık bir bölüme yerleştim" },
    { value: "baraj", label: "Barajı geçtim / kazanamadım / tercih yapmadım" },
  ],
  $ = [
    { value: "low", label: "50 – 70 arası" },
    { value: "mid", label: "70 – 85 arası" },
    { value: "high", label: "85 ve üzeri" },
  ],
  ke = [
    { value: "low", label: "2.5 altı" },
    { value: "mid", label: "2.5 – 3.0 arası" },
    { value: "high", label: "3.0 ve üzeri" },
  ],
  V = [
    {
      value: "saglik",
      label: "Sağlık",
      hint: "Tıp, hemşirelik, psikoloji, veterinerlik",
    },
    { value: "sayisal", label: "Sayısal", hint: "Mühendislik, finans" },
    { value: "sozel", label: "Sözel", hint: "İletişim, tarih, tercümanlık" },
  ],
  Q = [
    { value: "en", label: "İngilizce" },
    { value: "de", label: "Almanca" },
    { value: "fr", label: "Fransızca" },
    { value: "es", label: "İspanyolca" },
    { value: "it", label: "İtalyanca" },
    { value: "ru", label: "Rusça" },
    { value: "other", label: "Diğer" },
    {
      value: "none",
      label: "Hiçbiri / sadece Türkçe (hazırlık okumak istiyorum)",
    },
  ],
  J = [
    { value: "low", label: "A1 – A2", hint: "Başlangıç / temel" },
    { value: "mid", label: "B1", hint: "Orta" },
    { value: "high", label: "B2 – C2", hint: "İyi ve ileri" },
  ],
  Z = [
    { value: "5_10", label: "5.000$ – 10.000$ / yıllık" },
    { value: "10_20", label: "10.000$ – 20.000$ / yıllık" },
    { value: "20_40", label: "20.000$ – 40.000$ / yıllık" },
    { value: "40_plus", label: "40.000$ ve üzeri / yıllık" },
  ];
function ee(e) {
  return !e || e === "lise_okuyor"
    ? null
    : e === "lise_mezunu_yks_var"
      ? {
          label: "YKS durumunuz ve lise ortalamanız",
          gpaOptions: $,
          askYks: !0,
        }
      : U.includes(e)
        ? { label: "Üniversite not ortalamanız", gpaOptions: ke, askYks: !1 }
        : { label: "Lise not ortalamanız", gpaOptions: $, askYks: !1 };
}
function pe(e) {
  const a = ee(e.education);
  return !a || (a.askYks && !e.yks) ? !1 : !!e.gpa;
}
function we(e) {
  const a = ["education"];
  if (!e.education) return a;
  if (e.education === "lise_okuyor") return [...a, "calculate"];
  if (
    (a.push("scores"),
    !pe(e) || (a.push("dept"), !e.dept) || (a.push("lang"), !e.lang))
  )
    return a;
  if (e.lang === "none") a.push("budget");
  else {
    if ((a.push("level"), !e.level)) return a;
    a.push("budget");
  }
  return (e.budget && a.push("calculate"), a);
}
function Pe(e) {
  return e === "5_10"
    ? 1e4
    : e === "10_20"
      ? 2e4
      : e === "20_40"
        ? 4e4
        : 999999;
}
function De(e) {
  const a = e.lang,
    n = e.level;
  return {
    lang: a,
    isSufficient: n === "high",
    isMid: n === "mid",
    isLow: n === "low" || a === "none" || a === "",
  };
}
function ue(e, a, n) {
  return !(
    (e === "Hollanda" && !(a === "en" && n)) ||
    (e === "İtalya" && !((a === "en" || a === "it") && n))
  );
}
function x(e, a) {
  return a.replace(e, `**${e}**`);
}
function Re(e, a, n, s) {
  let t = "";
  return (
    e === "Almanya"
      ? a === "de" && n
        ? (t = "Almanca seviyeniz doğrudan eğitime başlamak için yeterlidir.")
        : a === "en" && n
          ? (t =
              "İngilizce seviyeniz yeterli. Not ortalamanız uygunsa %100 İngilizce bölümlere başvurabilirsiniz.")
          : (t = x(
              "Şartlı Kabul",
              "A0/A1 Almanca ile Şartlı Kabul alarak Almanya'da dil eğitimine başlayabilir, ardından üniversiteye geçebilirsiniz.",
            ))
      : ["İngiltere", "Amerika", "Kanada", "İrlanda", "Avustralya"].includes(e)
        ? a === "en" && n
          ? (t =
              "İngilizce seviyeniz doğrudan eğitime başlamak için yeterlidir.")
          : a === "en" && s
            ? (t =
                "Orta seviye İngilizceniz ile Pre-sessional veya kısa süreli hazırlık okuyarak başlayabilirsiniz.")
            : (t = x(
                "İngilizce Hazırlık (Foundation/ESL)",
                "İngilizce seviyeniz doğrudan giriş için yetersiz. Üniversite bünyesinde veya özel kurumlarda İngilizce Hazırlık (Foundation/ESL) okuyarak eğitiminize başlayabilirsiniz.",
              ))
        : ["Polonya", "Macaristan", "Letonya", "Litvanya"].includes(e)
          ? a === "en" && n
            ? (t =
                "İngilizce seviyeniz bu ülkede İngilizce eğitim almak için yeterlidir.")
            : (t = x(
                "1 yıllık İngilizce Hazırlık",
                "İngilizceniz yetersiz olsa bile, üniversitelerin sunduğu 1 yıllık İngilizce Hazırlık programlarıyla eğitiminize başlayabilirsiniz.",
              ))
          : e === "Çekya"
            ? a === "en" && n
              ? (t = x(
                  "ücretsiz",
                  "İngilizce seviyeniz yeterli (Eğitim ücretlidir). Dilerseniz Çekçe hazırlık okuyarak eğitiminizi ücretsiz alabilirsiniz.",
                ))
              : (t = x(
                  "1 yıllık Çekçe veya İngilizce Hazırlık",
                  "Üniversitelerin sunduğu 1 yıllık Çekçe veya İngilizce Hazırlık programlarına katılıp eğitiminize başlayabilirsiniz. Çekçe eğitim ücretsizdir.",
                ))
            : e === "Hollanda"
              ? a === "en" && n
                ? (t = "İngilizce seviyeniz doğrudan başvuru için yeterlidir.")
                : (t =
                    "Hollanda'da İngilizce hazırlık seçenekleri çok kısıtlıdır. İlgili bölümler için mutlaka İngilizce yeterlilik (min IELTS 6.0) belgesine ihtiyacınız olacak.")
              : e === "İtalya"
                ? (a === "en" || a === "it") && n
                  ? (t =
                      "Dil seviyeniz İtalya'daki programlara başvuru için yeterlidir.")
                  : (t =
                      "İtalya'da genellikle B2 seviyesinde dil (İngilizce/İtalyanca) talep edilir. Aksi durumda dil belgenizi almanız gerekecektir.")
                : e === "Fransa"
                  ? (a === "fr" || a === "en") && n
                    ? (t =
                        "Dil seviyeniz Fransa'daki Fransızca veya İngilizce programlara başvurmak için yeterlidir.")
                    : (t = x(
                        "dil okuluna",
                        "Fransa'da öncelikle dil okuluna kayıt olup dilinizi geliştirerek eğitime başlayabilirsiniz.",
                      ))
                  : e === "İspanya"
                    ? (a === "es" && (n || s)) || (a === "en" && n)
                      ? (t =
                          "Dil seviyeniz İspanya'da eğitim almak için yeterlidir.")
                      : (t = x(
                          "dil okulu",
                          "İspanya'da öncelikle dil okulu ile İspanyolca öğrenerek üniversiteye geçiş yapabilirsiniz.",
                        ))
                    : e === "Rusya" || e === "Ukrayna"
                      ? a === "ru" && n
                        ? (t =
                            "Rusça seviyeniz yeterli, doğrudan bölüme başlayabilirsiniz.")
                        : (t = x(
                            "Hazırlık (Podfak)",
                            "İlk yıl sıfırdan Hazırlık (Podfak) okuyarak eğitime başlarsınız. Önceden dil bilmenize gerek yoktur.",
                          ))
                      : e === "Güney Kore" &&
                        (a === "en" && n
                          ? (t =
                              "İngilizce seviyenizle İngilizce programlara başvurabilirsiniz.")
                          : a === "ko" && (n || s)
                            ? (t =
                                "Korece seviyeniz eğitime başlamak için uygundur.")
                            : (t = x(
                                "Korece hazırlık",
                                "Üniversitelerin sunduğu Korece hazırlık programlarıyla eğitiminize başlayıp sonrasında bölüme geçebilirsiniz.",
                              ))),
    t
  );
}
function Ce(e, a) {
  const n = [];
  return (
    a &&
      n.push({
        tone: "warning",
        text: "Kredi transferi veya lisans tamamlama yapabilmek için ön lisans eğitiminizden mezun olmanız gerekmektedir. Beraber erkenden planlamanızı yapabiliriz.",
      }),
    e === "Almanya"
      ? n.push({
          tone: "advantage",
          text: "Ön lisans eğitiminiz sayesinde, Türkiye'deki alanınızla ilgili bölümlerde Almanya'daki devlet üniversitelerinde doğrudan lisans eğitimine kabul alabilirsiniz.",
        })
      : e === "İngiltere" || e === "İrlanda"
        ? n.push({
            tone: "advantage",
            text: "Top-up degree programlarına başvurarak kredilerinizi saydırabilir ve lisans eğitiminizi 1 yılda tamamlayıp mezun olma fırsatından yararlanabilirsiniz.",
          })
        : e === "Amerika" || e === "Kanada"
          ? n.push({
              tone: "advantage",
              text: "Ön lisans derslerinizi (transfer öğrenci olarak) saydırarak lisans eğitimine ortadan başlayabilir ve bütçeden büyük tasarruf edebilirsiniz.",
            })
          : n.push({
              tone: "advantage",
              text: "Ön lisans eğitiminiz akademik yeterliliğinizi kanıtlar. Bazı üniversiteler Türkiye'de aldığınız kredileri sayarak sizi üst sınıflardan başlatabilir.",
            }),
    n
  );
}
function Ke(e) {
  const a = (n) => [...n, ...oe.filter((s) => !n.includes(s))];
  return e === "en"
    ? a(["İtalya", "Almanya", "İngiltere", "Amerika"])
    : e === "de"
      ? a(["Almanya"])
      : e === "fr"
        ? a(["Fransa"])
        : e === "es"
          ? a(["İspanya"])
          : e === "it"
            ? a(["İtalya"])
            : e === "ru"
              ? a(["Rusya", "Ukrayna"])
              : [...oe];
}
function Be(e) {
  if (e.education === "lise_okuyor") return { kind: "early" };
  if (!e.education || !e.dept || !e.lang || !e.budget) return { kind: "empty" };
  if (e.lang !== "none" && !e.level) return { kind: "empty" };
  const a = e.education,
    { lang: n, isSufficient: s, isMid: t } = De(e),
    o = Pe(e.budget);
  let k = "yok";
  U.includes(a) ? (k = "yerlesti") : e.yks && (k = e.yks);
  const b = Ee.filter(
      (r) =>
        !(
          (r.req_yks === "yerlesti" && k !== "yerlesti") ||
          (r.req_yks === "baraj" && a === "lise_mezunu_yks_yok") ||
          (e.dept === "saglik" && r.name === "Almanya") ||
          r.min_budget > o ||
          !ue(r.name, n, s)
        ),
    ),
    p =
      a === "lisans_mezunu"
        ? Le.filter(
            (r) =>
              !(
                (e.dept === "saglik" && r.name === "Almanya") ||
                (e.gpa === "low" && Te.includes(r.name)) ||
                (e.gpa === "mid" && Me.includes(r.name)) ||
                r.min_budget > o ||
                !ue(r.name, n, s)
              ),
          )
        : [],
    h = new Map(),
    O = a === "on_lisans_mezunu" || a === "on_lisans_okuyor";
  for (const r of b)
    h.set(r.name, {
      name: r.name,
      flag: r.flag,
      bachelorCallouts: O ? Ce(r.name, a === "on_lisans_okuyor") : [],
      bachelorBody: r.desc,
      masterCallouts: [],
      masterBody: "",
    });
  for (const r of p) {
    const f = h.get(r.name);
    f
      ? (f.masterBody = r.desc)
      : h.set(r.name, {
          name: r.name,
          flag: r.flag,
          bachelorCallouts: [],
          bachelorBody: "",
          masterCallouts: [],
          masterBody: r.desc,
        });
  }
  const P = Ke(n),
    K = [...h.values()]
      .map((r) => {
        const f = !!r.bachelorBody,
          v = !!r.masterBody;
        return {
          ...r,
          badge:
            f && v ? "LİSANS & YÜKSEK LİSANS" : f ? "LİSANS" : "YÜKSEK LİSANS",
          languageNote: Re(r.name, n, s, t),
        };
      })
      .sort((r, f) => {
        const v = P.indexOf(r.name),
          D = P.indexOf(f.name);
        return (v === -1 ? 999 : v) - (D === -1 ? 999 : D);
      });
  return K.length === 0 ? { kind: "empty" } : { kind: "list", countries: K };
}
function A(e, a) {
  return a ? (e.find((n) => n.value === a)?.label ?? a) : "";
}
function Fe(e, a) {
  const n = [
    `Eğitim: ${A(W, e.education) || "-"}`,
    e.yks ? `YKS: ${A(X, e.yks)}` : "",
    e.gpa ? `Not: ${A(U.includes(e.education) ? ke : $, e.gpa)}` : "",
    e.dept ? `Alan: ${A(V, e.dept)}` : "",
    e.lang ? `Dil: ${A(Q, e.lang)}` : "",
    e.level ? `Seviye: ${A(J, e.level)}` : "",
    e.budget ? `Bütçe: ${A(Z, e.budget)}` : "",
  ].filter(Boolean);
  return (
    a?.kind === "early"
      ? n.push("Sonuç: lise öğrencisi, erken planlama")
      : a?.kind === "empty"
        ? n.push("Sonuç: standart rota yok")
        : a?.kind === "list" &&
          n.push(`Ülkeler: ${a.countries.map((s) => s.name).join(", ")}`),
    n.join(`
`)
  );
}
export { Be as evaluateLive, we as stepsLive, ee as scoreStepLive, Fe as summarizeLive, Re as languageNoteLive, Ke as countryOrderLive, Ce as associateCalloutsLive, W as EDUCATION_LIVE, X as YKS_LIVE, $ as HS_GPA_LIVE, ke as UNI_GPA_LIVE, V as DEPT_LIVE, Q as LANG_LIVE, J as LEVEL_LIVE, Z as BUDGET_LIVE, Ee as BACHELOR_LIVE, Le as MASTER_LIVE };
