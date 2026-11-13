// YKS score -> German grade (NC) conversion tables of the YKS robot.
//
// PLACEHOLDER, NOT AN OFFICIAL TABLE. This is the line Avrupa Göç ships today (180 -> 4,0 and
// 560 -> 1,0, linear in between). The client will send a verified table; replace the data below
// with it, set NC_TABLES_PLACEHOLDER to false, and nothing else changes: the robot reads only this
// file (leads carry the flag as calc.result.ncTablePlaceholder).
//
// Lookup order (ncTableKey in yks-robot-math.ts): '<year>:<type>' (for example '2026:SAY'), then
// '<type>' ('SAY'), then 'default'. `points` are [yksScore, germanGrade] pairs in ascending YKS
// order; scores outside the first and last point are clamped, scores between two points are
// interpolated linearly, and the result is rounded to one decimal.

export interface NcTable {
  points: ReadonlyArray<readonly [yksScore: number, germanGrade: number]>;
}

/** True while NC_TABLES below is the placeholder line; set to false with the client's verified table. */
export const NC_TABLES_PLACEHOLDER: boolean = true;

export const NC_TABLES: Readonly<Record<string, NcTable>> = {
  default: { points: [[180, 4.0], [560, 1.0]] },
};
