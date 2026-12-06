/** Analyst call counts, ordered: strong buy, buy, hold, sell, strong sell. */
export type Counts = [number, number, number, number, number];

/** Gauge levels run left to right: 0 = strong sell … 4 = strong buy. */
export const RATING_LABELS = ['Strong sell', 'Sell', 'Hold', 'Buy', 'Strong buy'] as const;
export const SEG_COLORS = ['var(--sell)', 'var(--sell2)', 'var(--hold)', 'var(--buy2)', 'var(--buy)'];
export const TEXT_COLORS = ['var(--sell-t)', 'var(--sell-t)', 'var(--ink2)', 'var(--buy-t)', 'var(--buy-t)'];
/** Bar colours in Counts order (strong buy first). */
export const BAR_COLORS = ['var(--buy)', 'var(--buy2)', 'var(--hold)', 'var(--sell2)', 'var(--sell)'];

export interface RatingInfo {
  analysts: number;
  /** Average score from 1 (strong buy) to 5 (strong sell). */
  score: number;
  level: number;
  label: string;
  color: string;
  buy: number;
  hold: number;
  sell: number;
}

export function ratingInfo(c: Counts): RatingInfo {
  const [sb, b, h, se, ss] = c;
  const analysts = sb + b + h + se + ss;
  const score = analysts ? (sb + 2 * b + 3 * h + 4 * se + 5 * ss) / analysts : 3;
  const level = score <= 1.5 ? 4 : score <= 2.5 ? 3 : score <= 3.5 ? 2 : score <= 4.5 ? 1 : 0;
  return {
    analysts, score, level,
    label: RATING_LABELS[level],
    color: TEXT_COLORS[level],
    buy: sb + b, hold: h, sell: se + ss,
  };
}

/** Needle angle in degrees: -90 points at strong sell, +90 at strong buy. */
export const needleDeg = (score: number) => -90 + ((5 - score) / 4) * 180;

const CX = 200, CY = 170, RO = 128, RI = 100;
const pt = (a: number, r: number) => [CX + r * Math.cos((a * Math.PI) / 180), CY - r * Math.sin((a * Math.PI) / 180)];
const f = (v: number) => v.toFixed(1);

/** Five arc segments of the half-circle gauge, in a 400×200 view box. */
export const GAUGE_PATHS = SEG_COLORS.map((_, i) => {
  const a0 = 180 - 36 * i - (i ? 1.2 : 0);
  const a1 = 180 - 36 * (i + 1) + (i < 4 ? 1.2 : 0);
  const [x0, y0] = pt(a0, RO), [x1, y1] = pt(a1, RO), [x2, y2] = pt(a1, RI), [x3, y3] = pt(a0, RI);
  return `M${f(x0)} ${f(y0)} A${RO} ${RO} 0 0 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${RI} ${RI} 0 0 0 ${f(x3)} ${f(y3)} Z`;
});
