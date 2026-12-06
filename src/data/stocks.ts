import { ratingInfo, type Counts } from '../lib/rating';

/*
 * Sample figures for layout only: not real prices, targets or ratings.
 * Swap this module for a market-data client when one is available.
 */

export const AS_OF = 'Dec 2026';
export const TODAY = new Date(2026, 11, 6);
/** Labels for Stock.history, newest first. */
export const HISTORY_MONTHS = ['Dec 2026', 'Nov 2026', 'Oct 2026', 'Sep 2026'];

export interface Stock {
  ticker: string;
  name: string;
  exchange: string;
  sector: string;
  price: number;
  /** Today's move in percent. */
  dayChange: number;
  /** Average 12-month analyst target, and the lowest and highest target. */
  target: number;
  targetLow: number;
  targetHigh: number;
  /** Analyst calls per month, newest first (see HISTORY_MONTHS). */
  history: Counts[];
  counts: Counts;
  /** Forward P/E, its 5-year average and 5-year range. */
  pe: number;
  peAvg: number;
  peRange: [number, number];
  peg: number;
  /** Expected profit growth next year, percent. */
  growth: number;
  /** Seed for the sample price history. */
  seed: number;
}

type StockInput = Omit<Stock, 'counts'>;

const INPUT: StockInput[] = [
  {
    ticker: 'NVDA', name: 'NVIDIA', exchange: 'NASDAQ', sector: 'Semiconductors',
    price: 138.9, dayChange: 2.15, target: 175, targetLow: 120, targetHigh: 220,
    history: [[42, 17, 4, 1, 0], [40, 18, 5, 1, 0], [38, 19, 6, 1, 0], [37, 19, 7, 1, 0]],
    pe: 31.2, peAvg: 38.5, peRange: [24, 62], peg: 0.9, growth: 34, seed: 11,
  },
  {
    ticker: 'GOOGL', name: 'Alphabet', exchange: 'NASDAQ', sector: 'Internet services',
    price: 178.3, dayChange: -0.66, target: 212, targetLow: 160, targetHigh: 250,
    history: [[22, 26, 7, 1, 0], [21, 26, 8, 1, 0], [20, 26, 9, 1, 0], [19, 25, 10, 2, 0]],
    pe: 20.4, peAvg: 22.1, peRange: [16, 30], peg: 1.2, growth: 17, seed: 23,
  },
  {
    ticker: 'MSFT', name: 'Microsoft', exchange: 'NASDAQ', sector: 'Software',
    price: 441.2, dayChange: -0.37, target: 510, targetLow: 430, targetHigh: 600,
    history: [[38, 16, 4, 0, 0], [37, 17, 4, 0, 0], [37, 16, 5, 0, 0], [36, 16, 6, 0, 0]],
    pe: 31.8, peAvg: 30.2, peRange: [24, 38], peg: 2.1, growth: 15, seed: 37,
  },
  {
    ticker: 'AMZN', name: 'Amazon', exchange: 'NASDAQ', sector: 'Internet retail',
    price: 214.6, dayChange: 1.02, target: 255, targetLow: 200, targetHigh: 300,
    history: [[46, 18, 2, 0, 0], [45, 18, 3, 0, 0], [44, 19, 3, 0, 0], [43, 19, 4, 0, 0]],
    pe: 34.0, peAvg: 52.0, peRange: [30, 90], peg: 1.4, growth: 24, seed: 41,
  },
  {
    ticker: 'MU', name: 'Micron', exchange: 'NASDAQ', sector: 'Semiconductors',
    price: 98.4, dayChange: 3.1, target: 129, targetLow: 85, targetHigh: 175,
    history: [[14, 13, 5, 0, 0], [13, 13, 6, 0, 0], [12, 13, 6, 1, 0], [11, 12, 8, 1, 0]],
    pe: 9.8, peAvg: 14.5, peRange: [6, 28], peg: 0.4, growth: 25, seed: 53,
  },
  {
    ticker: 'AAPL', name: 'Apple', exchange: 'NASDAQ', sector: 'Consumer electronics',
    price: 229.4, dayChange: 0.84, target: 245, targetLow: 185, targetHigh: 300,
    history: [[12, 20, 11, 1, 1], [13, 20, 10, 1, 1], [13, 21, 10, 1, 0], [14, 21, 9, 1, 0]],
    pe: 30.1, peAvg: 25.4, peRange: [18, 34], peg: 2.6, growth: 12, seed: 67,
  },
];

export const STOCKS: Stock[] = INPUT.map((s) => ({ ...s, counts: s.history[0] }));

export const getStock = (ticker: string | undefined) =>
  STOCKS.find((s) => s.ticker === ticker?.toUpperCase());

/** Percent from today's price to the average target. */
export const upside = (s: Stock) => (s.target / s.price - 1) * 100;
/** Forward P/E against its own 5-year average, percent. */
export const premium = (s: Stock) => (s.pe / s.peAvg - 1) * 100;

/** Deterministic sample daily closes for the past year (253 trading days), ending at today's price. */
export function priceSeries(s: Stock, n = 253): number[] {
  const scale = s.price / 138.9;
  const start = s.price * 0.662;
  let sd = s.seed;
  let acc = 0;
  const walk: number[] = [];
  for (let i = 0; i < n; i++) {
    sd = (sd * 9301 + 49297) % 233280;
    acc += sd / 233280 - 0.5;
    walk.push(acc);
  }
  return walk.map((r, i) => {
    const t = i / (n - 1);
    const drift = start + (s.price - start) * t;
    const noise = (r - walk[0] - (walk[n - 1] - walk[0]) * t) * 3.2 * scale;
    return drift + noise + Math.sin(t * 9) * 4 * scale * (1 - t);
  });
}

export interface AnalystMove {
  date: string;
  text: string;
  /** Either a price change, a single price, or an upgrade badge. */
  from?: number;
  to?: number;
  upgrade?: boolean;
}

const round5 = (v: number) => Math.round(v / 5) * 5;

/** Sample analyst actions, scaled to the stock's target. */
export function analystMoves(s: Stock): AnalystMove[] {
  const label = ratingInfo(s.counts).label;
  return [
    { date: 'Dec 2', text: 'Sample broker A raised its target', from: round5(s.target * 0.914), to: round5(s.target * 1.057) },
    { date: 'Nov 21', text: 'Sample broker B upgraded to Buy', upgrade: true },
    { date: 'Nov 20', text: `Sample broker C kept ${label}`, to: round5(s.target * 1.086) },
    { date: 'Nov 6', text: 'Sample broker D lowered its target', from: round5(s.target * 0.857), to: round5(s.target * 0.8) },
  ];
}
