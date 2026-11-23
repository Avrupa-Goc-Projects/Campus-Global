---
# Neutral template for guide pages that the weekly Hermes SEO job (ops/hermes-seo) creates with POST icerik/yeni.
# A clone keeps every key the panel cannot edit (pill, sections.heads, sections.related, sources, ymyl, reviewBy),
# so this page carries only generic values and no sources. Its own dataGaps flag keeps it out of production (never
# remove it); a clone gets "panel-draft" instead. A published clone is linked from the /rehber/ hub automatically
# ("Yeni rehberler", src/components/blocks/NewGuides.astro), so it is never an orphan.
path: /rehber/otomatik-sablon/
template: T09
title: "Rehber şablonu | Campus Global"
description: "Haftalık SEO işinin yeni rehber yazılarını açtığı boş şablon. Bu sayfa canlı sitede görünmez, yalnız panelde şablon olarak kullanılır."
h1: "Rehber şablonu: yeni yazılar için boş sayfa"
lead: "Bu sayfa yalnız şablon olarak kullanılır. Yeni yazı açıldığında metin, başlıklar ve kaynaklar yazının kendisinden gelir."
pill: "Rehber"
line: rehber
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Rehber", "/rehber/"]
  - ["Rehber şablonu", "/rehber/otomatik-sablon/"]
priority: P2
phase: "2"
ymyl: false
updatedDate: 2026-11-19
dataGaps: ["hermes-template"]
sections:
  heads:
    faq: { title: "Sık sorulan sorular", lead: "Bu konuda en çok sorulanlar." }
    related: { title: "Rehberde devam et", lead: "Başvuru, ülke, bölüm ve sınav rehberleri." }
    lead: { title: "Planını birlikte kuralım", lead: "Hedefini ve takvimini yaz; seçeneklerini resmî kaynaklarla birlikte okuyalım." }
  related:
    - /rehber/
    - /universite/
    - /yuksek-lisans/
    - /dil-okullari/
---
Bu sayfa yeni rehber yazıları için şablondur ve canlı sitede görünmez.
