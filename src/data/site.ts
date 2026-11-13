// Single source for NAP and contact data. Only confirmed facts have values; everything else is null.
// null means TODO(client): features that depend on it must gate on the value (see lib/placeholder.ts).
export const site = {
  name: 'Campus Global',
  url: 'https://campusglobal.com.tr',
  locale: 'tr_TR',
  lang: 'tr',
  phone: { display: '0212 909 20 34', tel: '+902129092034' },
  email: 'info@campusglobal.com.tr',
  hours: {
    label: 'Hafta içi 09:00-18:30',
    spec: [{ days: ['Mo', 'Tu', 'We', 'Th', 'Fr'], opens: '09:00', closes: '18:30' }],
  },
  icef: {
    iasId: '7081',
    profileUrl: null as string | null, // TODO(client)
    // 180 px wide (2x of the largest 88 px display); the 650 px original stays in public/brand/.
    badge: '/brand/icef-agency-badge-7081-180.webp',
  },
  // Live /iletisim/ lists 6 offices; the live home footer lists 5 (Adana). TODO(client) confirm.
  officeCount: 6,
  // TODO(client): all social profile URLs.
  social: {
    instagram: null as string | null,
    youtube: null as string | null,
    tiktok: null as string | null,
    googleBusiness: null as string | null,
  },
  // Legal identity, taken from avrupagoc.com (same company, owner ruling 2026-11-11).
  legal: {
    companyName: 'Avrupa Göç Danışmanlık Ltd. Şti.' as string | null,
    mersis: '0106156049000001' as string | null,
    taxId: null as string | null,
    verbis: null as string | null,
  },
  ogImage: '/og/default.jpg',
  themeColor: '#ECFAF7',
} as const;

export type Site = typeof site;
