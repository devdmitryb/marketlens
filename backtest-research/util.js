function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const daysBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
function quantile(a, q) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}
// First index whose date is strictly after `date`.
function firstAfter(dates, date) {
  let lo = 0, hi = dates.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (dates[mid] > date) hi = mid; else lo = mid + 1;
  }
  return lo;
}
const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);

// An income row with no real publication date: accepted on or before the last day of its own period.
const isPlaceholder = r => !r.acceptedDate || r.acceptedDate.slice(0, 10) <= r.date;
// First signal date on which an income row may be used.
function usableFrom(r, placeholderLag) {
  if (!isPlaceholder(r)) return addDays(r.acceptedDate.slice(0, 10), 1);
  const assumed = addDays(r.date, placeholderLag);
  return r.filingDate && r.filingDate >= assumed ? addDays(r.filingDate, 1) : assumed;
}
module.exports = { rng, daysBetween, mean, quantile, firstAfter, isPlaceholder, usableFrom };
