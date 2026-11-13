// Gap key families of the "İçerik boşlukları" section: which keys belong together, what they are in Turkish and
// what the site owner has to provide. Keys come from the preview build's _gaps.json (cg-gaps meta and data-gap
// attributes, scripts/check-placeholders.mjs) and from page front matter `dataGaps`. First match wins.

/** `{ id, label, provide, severity }`; `severity` is the default, a page hidden in production is always yüksek. */
export const GAP_FAMILIES = [
  { id: 'google', test: (k) => /^site\.(googleRating|googleReviewCount|social\.googleBusiness)$/.test(k), label: 'Google puanı ve işletme profili', provide: 'Google işletme profilinin bağlantısı, güncel puan ve yorum sayısı.', severity: 'yüksek' },
  { id: 'ogrenci-sayisi', test: (k) => /^site\.studentCount$/.test(k), label: 'Öğrenci sayısı', provide: 'Bugüne kadar gönderilen öğrenci sayısı ve hangi yıldan beri sayıldığı.', severity: 'yüksek' },
  { id: 'kep', test: (k) => /kep/i.test(k), label: 'KEP adresi', provide: 'Şirketin kayıtlı elektronik posta (KEP) adresi.', severity: 'yüksek' },
  { id: 'sosyal', test: (k) => /^site\.social\./.test(k), label: 'Sosyal hesaplar', provide: 'Instagram, TikTok ve YouTube hesaplarının tam adresleri (kullanılmayan hesap varsa "yok" yaz).', severity: 'yüksek' },
  { id: 'icef', test: (k) => /^site\.icef\./.test(k), label: 'ICEF ajans profili', provide: 'ICEF Agency Status profil sayfasının adresi.', severity: 'orta' },
  { id: 'whatsapp', test: (k) => /^whatsapp/.test(k), label: 'WhatsApp hatları', provide: 'Program hatlarına göre WhatsApp numaraları.', severity: 'yüksek' },
  { id: 'ofis', test: (k) => /^office\./.test(k), label: 'Ofis bilgileri', provide: 'Ofisin açık adresi, ilçesi ve öne çıkan bilgileri (Google Haritalar bağlantısıyla).', severity: 'yüksek' },
  { id: 'hat-onayi', test: (k) => k === 'line-confirmation', label: 'Program onayı', provide: 'Bu ülke ve programın satılıp satılmadığı (evet ise sayfa yayına girer).', severity: 'yüksek' },
  { id: 'partner-okullar', test: (k) => k === 'partner-list', label: 'Partner okullar', provide: 'Bu sayfada anılacak anlaşmalı okulların listesi.', severity: 'yüksek' },
  { id: 'fiyat-tablosu', test: (k) => k === 'price-matrix' || /^price\./.test(k), label: 'Fiyat tablosu', provide: 'Okul fiyat listeleri (haftalık ders ücreti, kayıt ücreti, konaklama).', severity: 'yüksek' },
  { id: 'okul-listesi', test: (k) => k === 'city-school-list', label: 'Şehirdeki okullar', provide: 'Bu şehirde çalışılan okulların listesi.', severity: 'yüksek' },
  { id: 'maliyet', test: (k) => k === 'cost-data' || /^cost\./.test(k), label: 'Maliyet tablosu', provide: 'Tablodaki boş satırların tutarı ve kaynağı.', severity: 'orta' },
  { id: 'one-cikan-rakamlar', test: (k) => /^facts\./.test(k), label: 'Öne çıkan rakamlar', provide: 'Sayfanın üstündeki rakam kutusunun değeri ve kaynağı.', severity: 'orta' },
  { id: 'referans', test: (k) => k === 'testimonials', label: 'Öğrenci yorumları', provide: 'Bu programdan bir öğrencinin yazılı onaylı yorumu ya da videosu.', severity: 'yüksek' },
  { id: 'hikaye', test: (k) => /^story\./.test(k), label: 'Hikâye metni', provide: 'Hikâyenin alıntısı ve imzası (yazılı onaylı).', severity: 'orta' },
  { id: 'sinav-hizmeti', test: (k) => /^exam\.[^.]+\.cg-offer$/.test(k), label: 'Sınav hazırlık hizmeti', provide: 'Bu sınava kurs ya da deneme sınavı verilip verilmediği.', severity: 'orta' },
  { id: 'sinav-sitesi', test: (k) => /^exam\.[^.]+\.official-url$/.test(k), label: 'Sınavın resmî sitesi', provide: 'Sınavın resmî sayfasının adresi.', severity: 'orta' },
  { id: 'program-seridi', test: (k) => /^lane\./.test(k), label: 'Program şeridi', provide: 'Ana sayfadaki program kutusunun ülkeleri ve koşulları.', severity: 'orta' },
  { id: 'kontrol-eden', test: (k) => /^guide\..+\.reviewer$/.test(k), label: 'Kontrol eden danışman', provide: 'Sayfayı kontrol eden danışmanın adı (consultants listesinden).', severity: 'düşük' },
  { id: 'uygunluk', test: (k) => k === 'eligibility-review', label: 'Uygunluk aracı kontrolü', provide: 'Uygunluk aracının kurallarının bir danışman tarafından onayı.', severity: 'orta' },
  { id: 'taslak', test: (k) => k === 'panel-draft', label: 'Taslak', provide: 'Yazı panelde taslak olarak duruyor; içeriği bitince "Yayına al" de.', severity: 'orta' },
];

/** Keys that are not content gaps: fixtures, dev pages, and video slots (the Video section lists those). */
export const SKIP_KEY = (k) => k === 'fixture' || /^dev\./.test(k) || /^video\./.test(k);

/** The family of a key; unknown keys form their own family named after the key's first part. */
export function familyOfKey(key) {
  const f = GAP_FAMILIES.find((x) => x.test(key));
  if (f) return f;
  const head = key.split('.')[0];
  return { id: `diger-${head}`, label: `Veri bekleniyor: ${head}`, provide: `"${key}" için eksik bilgi.`, severity: 'orta' };
}
