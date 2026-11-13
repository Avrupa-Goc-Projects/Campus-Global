// Shared data helpers for the office pages (WP-11): /ofisler/ (T11H) and /ofisler/<slug>/ (T11).
// Pure functions plus one collection reader, so the visible blocks, the page facts and the JSON-LD
// of an office page are all built from the same office record.
import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '@/data/site';
import { officeHasLocalBusiness, officeIsIndexable } from '@/lib/gates';
import type { OfficeFacts } from '@/lib/jsonld';

/** Structural copies of the block prop types (OfficeCards OfficeCardData, Facts FactItem). */
export interface OfficeCardInput {
  slug: string;
  cityName: string;
  district: string | null;
  isHeadquarters?: boolean | null;
  address: { street: string; postalCode: string | null; locality: string; region: string } | null;
  phone: string | null;
  openingHours: Array<{ days: string[]; opens: string; closes: string }> | null;
  verified: boolean;
}
export interface FactInput {
  value: string;
  label: string;
  gap?: string;
}

export type OfficeEntry = CollectionEntry<'offices'>;
export type OfficeData = OfficeEntry['data'];

/** Display order of the offices (same as the live /iletisim/ list and the footer). */
export const OFFICE_ORDER = ['istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'adana'] as const;

/** Route of one office page ("/ofisler/ankara/"). */
export function officePath(slug: string): string {
  return `/ofisler/${slug}/`;
}

/** All offices in display order. */
export async function getOffices(): Promise<OfficeEntry[]> {
  const all = await getCollection('offices');
  return [...all].sort(
    (a, b) =>
      OFFICE_ORDER.indexOf(a.data.slug as (typeof OFFICE_ORDER)[number]) -
      OFFICE_ORDER.indexOf(b.data.slug as (typeof OFFICE_ORDER)[number]),
  );
}

/**
 * Card input for <OfficeCards>. The block prints an address only when `verified` is true.
 * Office seeds hold an address only when the live site prints it (R 04 section 5.1), so an
 * address that exists is a confirmed address even while the office as a whole is still
 * `verified: false` (phone and hours per office are not confirmed). The card therefore gets
 * `verified: true` exactly when an address exists. Indexing and LocalBusiness keep following the
 * real `verified` flag through officeIsIndexable() and officeHasLocalBusiness().
 */
export function toCardData(office: OfficeData): OfficeCardInput {
  return {
    slug: office.slug,
    cityName: office.cityName,
    district: office.district,
    isHeadquarters: office.isHeadquarters,
    address: office.address,
    phone: office.phone,
    openingHours: office.openingHours,
    verified: office.address !== null,
  };
}

/** Turkish locative of the city names ("Ankara’da", "İzmir’de", "Bursa’da"), used in copy. */
const LOCATIVE: Record<string, string> = {
  istanbul: 'İstanbul’da',
  ankara: 'Ankara’da',
  izmir: 'İzmir’de',
  bursa: 'Bursa’da',
  antalya: 'Antalya’da',
  adana: 'Adana’da',
};
export function inCity(slug: string): string {
  return LOCATIVE[slug] ?? slug;
}

/**
 * The four stat cells of an office page: district, phone with hours, e-mail, online. A missing
 * district is a gap cell (chip on preview, dropped in production). Phone and hours fall back to
 * the central line in site.ts, as the mock contact page does.
 */
export function officeFacts(office: OfficeData): FactInput[] {
  const hours = office.openingHours?.length ? null : site.hours.label.toLocaleLowerCase('tr');
  return [
    office.district
      ? { value: office.district, label: `${office.cityName} ofisinin bulunduğu semt` }
      : { value: '', label: `${office.cityName} ofisinin bulunduğu semt`, gap: `${office.cityName} ofisi semti` },
    { value: office.phone ?? site.phone.display, label: office.phone ? 'telefon' : hours ? `merkezi hat, ${hours}` : 'merkezi hat' },
    { value: 'E-posta', label: site.email },
    { value: 'Online', label: 'istersen ofise gelmeden görüşme' },
  ];
}

/** Facts for the /ofisler/ index (the mock contact facts: count, phone, e-mail, online). */
export function indexFacts(officeCount: number): FactInput[] {
  return [
    { value: String(officeCount), label: 'şehirde ofis: İstanbul, Ankara, İzmir, Bursa, Antalya, Adana' },
    { value: site.phone.display, label: `telefon, ${site.hours.label.toLocaleLowerCase('tr')}` },
    { value: 'E-posta', label: site.email },
    { value: 'Online', label: 'istersen ofise gelmeden görüşme' },
  ];
}

/** True when the office page may be indexed (verified office). Sitemap-config applies the same rule. */
export function isIndexable(office: OfficeData, pageNoindex = false): boolean {
  return officeIsIndexable(office) && !pageNoindex;
}

/** Input of localBusiness(); the builder itself returns null for anything unverified. */
export function localBusinessInput(office: OfficeData, photoSrc?: string): OfficeFacts | null {
  if (!officeHasLocalBusiness(office)) return null;
  return {
    slug: office.slug,
    cityName: office.cityName,
    verified: office.verified,
    address: office.address,
    geo: office.geo,
    phone: office.phone,
    openingHours: office.openingHours,
    image: photoSrc ?? null,
  };
}
