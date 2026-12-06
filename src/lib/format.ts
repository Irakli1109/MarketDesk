/** Signed number with a true minus sign: +2.15, −0.66. */
export const sign = (v: number, digits: number) =>
  (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(digits);

export const pct = (v: number, digits = 1) => sign(v, digits) + '%';

/** $138.90 for prices; whole-dollar targets print without cents ($175). */
export const usd = (v: number) => '$' + (Number.isInteger(v) ? String(v) : v.toFixed(2));
export const price = (v: number) => '$' + v.toFixed(2);

export const clock = (ts: number) =>
  new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const numberWord = (n: number) => WORDS[n] ?? String(n);
