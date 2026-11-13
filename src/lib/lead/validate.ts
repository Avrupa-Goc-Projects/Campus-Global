// Field validation for every lead form (plan 11.2). Ported from the mock's `phoneOk` (index.html
// lines 1706-1711); the same rule runs in the browser and (re-implemented) in the WP-14 Worker.

/** Strips non-digits, a leading 90 (12 digits) and a leading 0 (11 digits). Null when not a valid number. */
export function nationalPhone(value: unknown): string | null {
  let d = String(value ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('90')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.length === 10 && /^[2-5]/.test(d) ? d : null;
}

/** Mock rule: 10 national digits starting with 2-5 (so landlines pass too). */
export function phoneOk(value: unknown): boolean {
  return nationalPhone(value) !== null;
}

/** `+90XXXXXXXXXX` for the payload, or null when the number is invalid. */
export function toE164(value: unknown): string | null {
  const d = nationalPhone(value);
  return d === null ? null : `+90${d}`;
}

/** Name is required; one character is treated as empty (the Worker requires two). */
export function nameOk(value: unknown): boolean {
  return String(value ?? '').trim().length >= 2;
}

export interface FieldErrors {
  name: boolean;
  phone: boolean;
  kvkk: boolean;
}

/** True flags mark the failing fields. */
export function validateLead(input: { name: unknown; phone: unknown; kvkk: unknown }): FieldErrors {
  return { name: !nameOk(input.name), phone: !phoneOk(input.phone), kvkk: input.kvkk !== true };
}

export function hasErrors(errors: FieldErrors): boolean {
  return errors.name || errors.phone || errors.kvkk;
}
