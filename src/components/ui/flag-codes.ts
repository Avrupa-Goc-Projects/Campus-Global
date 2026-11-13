// The flag codes used by the mock C pages (R 01 section 6.4). SVGs: public/flags/<code>.svg.
export const flagCodes = [
  'ae', 'at', 'au', 'ca', 'ch', 'cz', 'de', 'es', 'fr', 'gb', 'gb-sct',
  'hu', 'ie', 'it', 'kr', 'mt', 'nl', 'nz', 'pl', 'us', 'za',
] as const;

export type FlagCode = (typeof flagCodes)[number];

export function isFlagCode(value: string): value is FlagCode {
  return (flagCodes as readonly string[]).includes(value);
}
