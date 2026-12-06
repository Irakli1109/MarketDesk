import type { CSSProperties } from 'react';
import { upside, type Stock } from '../data/stocks';
import { pct, sign, usd } from '../lib/format';

/** Range chart: today's price (0%), average target, and lowest-to-highest target per stock. */
export function UpsideChart({ stocks, selected, onPick, mounted }: {
  stocks: Stock[];
  selected: string;
  onPick: (ticker: string) => void;
  mounted: boolean;
}) {
  const rows = stocks
    .map((s) => ({ s, up: upside(s), lo: (s.targetLow / s.price - 1) * 100, hi: (s.targetHigh / s.price - 1) * 100 }))
    .sort((a, b) => b.up - a.up);
  const min = Math.min(-30, Math.floor(Math.min(...rows.map((r) => r.lo)) / 10) * 10 - 10);
  const max = Math.max(80, Math.ceil(Math.max(...rows.map((r) => r.hi)) / 10) * 10);
  const span = max - min;
  const pos = (v: number) => ((v - min) / span) * 100;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / 20) * 20; v <= max; v += 20) ticks.push(v);

  return (
    <>
      <div className="muted" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', fontSize: 13, alignItems: 'center', margin: '14px 0 10px' }}>
        <Legend swatch={{ background: 'var(--ink)' }}>Today</Legend>
        <Legend swatch={{ background: 'var(--accent)' }}>Average target</Legend>
        <Legend swatch={{ width: 24, height: 10, borderRadius: 5, background: 'var(--range)' }}>Lowest to highest target</Legend>
      </div>
      <div style={{ position: 'relative' }}>
        <div aria-hidden="true" style={{ position: 'absolute', top: 0, bottom: 26, left: 88, right: 112 }}>
          {ticks.map((v) => (
            <div key={v} style={{ position: 'absolute', top: 0, bottom: 0, width: 1, left: `${pos(v)}%`, background: v === 0 ? 'var(--grid0)' : 'var(--grid)' }} />
          ))}
        </div>
        {rows.map(({ s, up, lo, hi }) => (
          <div key={s.ticker} style={{
            display: 'grid', gridTemplateColumns: '72px minmax(0, 1fr) 96px', gap: 16, alignItems: 'center', height: 50,
            borderRadius: 14, background: s.ticker === selected ? 'var(--sel)' : 'transparent', transition: 'background-color .4s ease',
          }}>
            <button onClick={() => onPick(s.ticker)} className="plain-btn" style={{ minHeight: 40, padding: '0 10px', fontWeight: 700, fontSize: 15, borderRadius: 10 }}>
              {s.ticker}
            </button>
            <div style={{ position: 'relative', height: 32 }}>
              <div style={{
                position: 'absolute', top: 11, height: 10, borderRadius: 5, background: 'var(--range)',
                left: `${pos(mounted ? lo : 0)}%`, width: `${mounted ? ((hi - lo) / span) * 100 : 0}%`,
                transition: 'left 1s cubic-bezier(.2,.8,.2,1), width 1s cubic-bezier(.2,.8,.2,1)',
              }} />
              <Dot left={pos(mounted ? up : 0)} color="var(--accent)" moving />
              <Dot left={pos(0)} color="var(--ink)" />
            </div>
            <div className="num" style={{ textAlign: 'right', paddingRight: 10 }}>
              <span style={{ fontWeight: 700 }}>{pct(up)}</span>
              <span className="muted" style={{ display: 'block', fontSize: 12 }}>to {usd(s.target)}</span>
            </div>
          </div>
        ))}
        <div style={{ position: 'relative', height: 26, marginLeft: 88, marginRight: 112 }}>
          {ticks.map((v) => (
            <span key={v} className="num muted" style={{ position: 'absolute', top: 6, transform: 'translateX(-50%)', fontSize: 12, left: `${pos(v)}%` }}>
              {sign(v, 0)}%
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

function Dot({ left, color, moving }: { left: number; color: string; moving?: boolean }) {
  return (
    <div style={{
      position: 'absolute', top: 8, width: 16, height: 16, borderRadius: '50%', background: color,
      boxShadow: '0 0 0 3px var(--card)', left: `calc(${left}% - 8px)`,
      transition: moving ? 'left 1.1s cubic-bezier(.34,1.2,.5,1)' : undefined,
    }} />
  );
}

function Legend({ swatch, children }: { swatch: CSSProperties; children: string }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 12, height: 12, borderRadius: '50%', ...swatch }} />{children}
    </span>
  );
}
