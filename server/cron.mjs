// Five-field cron expressions evaluated in a time zone (the figure watcher's WATCH_CRON). No dependencies.

const FIELDS = [
  { name: 'minute', min: 0, max: 59 },
  { name: 'hour', min: 0, max: 23 },
  { name: 'day', min: 1, max: 31 },
  { name: 'month', min: 1, max: 12 },
  { name: 'weekday', min: 0, max: 7 },
];

/**
 * Parses a five-field cron expression (minute hour day month weekday; `*`, numbers, `a-b`, lists, `/step`;
 * weekday 0 or 7 is Sunday). Returns `{ sets: Set[5], dayAny, weekdayAny }` or throws with a reason.
 */
export function parseCron(expr) {
  const parts = String(expr ?? '').trim().split(/\s+/);
  if (parts.length !== 5) throw new Error(`cron must have 5 fields (minute hour day month weekday), got "${expr}"`);
  const sets = parts.map((part, i) => {
    const { name, min, max } = FIELDS[i];
    const set = new Set();
    for (const piece of part.split(',')) {
      const m = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(piece);
      if (!m) throw new Error(`cron ${name} field "${part}" is not understood`);
      const step = m[2] ? Number(m[2]) : 1;
      let [lo, hi] = m[1] === '*' ? [min, max] : m[1].split('-').map(Number);
      if (hi === undefined) hi = m[2] ? max : lo;
      if (step < 1 || lo < min || hi > max || lo > hi) throw new Error(`cron ${name} field "${part}" is out of range ${min}-${max}`);
      for (let v = lo; v <= hi; v += step) set.add(i === 4 && v === 7 ? 0 : v);
    }
    return set;
  });
  return { sets, dayAny: parts[2] === '*', weekdayAny: parts[4] === '*' };
}

const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const formatters = new Map();
function zoned(date, timeZone) {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', weekday: 'short' });
    formatters.set(timeZone, f);
  }
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return { minute: Number(p.minute), hour: Number(p.hour), day: Number(p.day), month: Number(p.month), weekday: WEEKDAY[p.weekday] };
}

/** The first minute strictly after `after` that matches the cron expression in `timeZone`. */
export function nextCronTime(expr, after, timeZone) {
  const cron = typeof expr === 'string' ? parseCron(expr) : expr;
  const [minutes, hours, days, months, weekdays] = cron.sets;
  let t = Math.floor(after.getTime() / 60_000) * 60_000 + 60_000;
  const limit = t + 400 * 86_400_000;
  while (t < limit) {
    const z = zoned(new Date(t), timeZone);
    const dayOk = cron.dayAny && cron.weekdayAny ? true : cron.dayAny ? weekdays.has(z.weekday) : cron.weekdayAny ? days.has(z.day) : days.has(z.day) || weekdays.has(z.weekday);
    if (!months.has(z.month) || !dayOk || !hours.has(z.hour)) {
      t += (60 - z.minute) * 60_000; // jump to the next local hour
      continue;
    }
    if (minutes.has(z.minute)) return new Date(t);
    t += 60_000;
  }
  throw new Error(`cron "${typeof expr === 'string' ? expr : 'expression'}" matches no time within 400 days`);
}

