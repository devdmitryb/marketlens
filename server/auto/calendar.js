// NYSE session calendar and Eastern Time helpers. Unscheduled closures are not listed: the job takes
// the days it processes from SPY's bars, so such a day is simply never there.
const DAY = 864e5;
const CLOSE_READY = 18 * 60;   // ET minutes after which the day's bar is treated as final
const OPEN = 9 * 60 + 30;

const iso = ms => new Date(ms).toISOString().slice(0, 10);
const addDays = (date, n) => iso(Date.parse(date) + n * DAY);
const weekday = date => new Date(Date.parse(date)).getUTCDay();

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function eastern(now) {
  const p = Object.fromEntries(formatter.formatToParts(now).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

// The nth given weekday of a month (month is 1-12).
function nth(year, month, day, n) {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  return addDays(first, (day - weekday(first) + 7) % 7 + 7 * (n - 1));
}

function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return `${y}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String(n % 31 + 1).padStart(2, '0')}`;
}

// A fixed-date holiday moves to Friday from Saturday and to Monday from Sunday.
const observed = date => weekday(date) === 6 ? addDays(date, -1) : weekday(date) === 0 ? addDays(date, 1) : date;

function holidays(y) {
  const lastMondayOfMay = addDays(nth(y, 6, 1, 1), -7);
  const newYear = `${y}-01-01`;
  return new Set([
    ...(y >= 2022 ? [observed(`${y}-06-19`)] : []), // Juneteenth, closed since 2022
    // New Year on a Saturday is not moved back into the old year.
    ...(weekday(newYear) === 6 ? [] : [observed(newYear)]),
    nth(y, 1, 1, 3), nth(y, 2, 1, 3), addDays(easter(y), -2), lastMondayOfMay,
    observed(`${y}-07-04`), nth(y, 9, 1, 1), nth(y, 11, 4, 4), observed(`${y}-12-25`),
  ]);
}

const isSession = date => weekday(date) % 6 !== 0 && !holidays(Number(date.slice(0, 4))).has(date);

function step(date, by) {
  let d = addDays(date, by);
  while (!isSession(d)) d = addDays(d, by);
  return d;
}
const nextSession = date => step(date, 1);
const prevSession = date => step(date, -1);

// The most recent session whose daily bar should be final.
function lastCompleteSession(now) {
  const t = eastern(now);
  return isSession(t.date) && t.minutes >= CLOSE_READY ? t.date : prevSession(t.date);
}

// Has the market opened again since `day`? Past that point the day's signals are late.
function afterNextOpen(day, now) {
  const next = nextSession(day), t = eastern(now);
  return t.date > next || (t.date === next && t.minutes >= OPEN);
}

module.exports = { eastern, isSession, nextSession, prevSession, lastCompleteSession, afterNextOpen };
