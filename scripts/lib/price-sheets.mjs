// The school price lists (src/content/priceSheets/*.json) read as a pseudo fact topic, so `facts:due` lists a sheet
// that has expired or ends soon next to the figures that need a person (code review I1). Pure file reading, no build.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const PRICE_SHEETS_TOPIC = 'priceSheets';
/** A price sheet is listed this many days before its `validUntil`. */
export const SHEET_SOON_DAYS = 30;

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

/**
 * `{ topic, title, items: [{ key: campus id, label, sourceUrl, checked, validUntil }] }` for every price sheet whose campus
 * exists, or null without sheets. The page that prints a sheet is `src/content/pages/okullar/<campus>.md` when it exists.
 */
export function priceSheetTopic(root) {
  const dir = join(root, 'src/content/priceSheets');
  if (!existsSync(dir)) return null;
  const items = [];
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
    const sheet = readJson(join(dir, name));
    const campus = sheet ? readJson(join(root, 'src/content/campuses', `${sheet.campus}.json`)) : null;
    if (!sheet || !campus || !sheet.validUntil) continue;
    items.push({
      key: sheet.campus,
      label: `${campus.cityName}: okul fiyat listesi (${campus.priceYear})`,
      sourceUrl: sheet.sourceUrl ?? campus.pricesUrl,
      checked: sheet.checked ?? campus.pricesChecked,
      validUntil: sheet.validUntil,
    });
  }
  return items.length === 0 ? null : { topic: PRICE_SHEETS_TOPIC, title: 'Okul fiyat listeleri', items };
}

/** The relative path of the campus page of a price sheet, or null. */
export function campusPageOf(root, campusId) {
  const rel = `src/content/pages/okullar/${campusId}.md`;
  return existsSync(join(root, rel)) ? rel : null;
}
