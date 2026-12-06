import { getStock, upside, type Stock } from '../data/stocks';
import { clock, pct, price, usd } from './format';

export type AlertKind = 'priceBelow' | 'priceAbove' | 'upsideAbove' | 'peBelow' | 'rating' | 'targetMove' | 'earnings';

export interface Alert {
  id: string;
  ticker: string;
  kind: AlertKind;
  /** Threshold for numeric kinds. */
  value?: number;
  enabled: boolean;
  createdAt: number;
}

export interface AlertView {
  alert: Alert;
  stock: Stock;
  title: string;
  /** Current reading, e.g. "$138.90" or "+31.1% to $129 target". */
  now?: string;
  /** What an event-type alert watches for. */
  watches?: string;
  triggered: boolean;
  time: string;
}

/** Turns a stored alert into what the UI shows, checked against current figures. */
export function describeAlert(alert: Alert): AlertView | null {
  const s = getStock(alert.ticker);
  if (!s) return null;
  const v = alert.value ?? 0;
  const base = { alert, stock: s, time: clock(alert.createdAt) };
  let view: Omit<AlertView, keyof typeof base>;
  switch (alert.kind) {
    case 'priceBelow':
      view = { title: `${s.ticker} price below ${usd(v)}`, now: price(s.price), triggered: s.price < v };
      break;
    case 'priceAbove':
      view = { title: `${s.ticker} price above ${usd(v)}`, now: price(s.price), triggered: s.price > v };
      break;
    case 'upsideAbove': {
      const up = upside(s);
      view = { title: `${s.ticker} upside above ${v}%`, now: `${pct(up)} to ${usd(s.target)} target`, triggered: up > v };
      break;
    }
    case 'peBelow':
      view = { title: `${s.ticker} fwd P/E below ${v}×`, now: `${s.pe.toFixed(1)}×`, triggered: s.pe < v };
      break;
    case 'rating':
      view = { title: `${s.ticker} rating change`, watches: 'Any upgrade or downgrade', triggered: false };
      break;
    case 'targetMove':
      view = { title: `${s.ticker} target moves 5%+`, watches: 'When the average target moves 5% or more', triggered: false };
      break;
    case 'earnings':
      view = { title: `${s.ticker} earnings reminder`, watches: 'The day before earnings', triggered: false };
      break;
  }
  return { ...base, ...view, triggered: alert.enabled && view.triggered };
}

export const alertSubline = (v: AlertView) =>
  !v.alert.enabled ? 'Paused' : v.now ? `Now ${v.now}` : v.watches ?? '';

export function describeAll(alerts: Alert[]) {
  const views = alerts.map(describeAlert).filter((v): v is AlertView => v !== null);
  return {
    views,
    triggered: views.filter((v) => v.triggered),
    watching: views.filter((v) => !v.triggered),
  };
}
