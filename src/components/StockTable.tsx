import { useState } from 'react';
import { premium, upside, type Stock } from '../data/stocks';
import { pct, price, sign, usd } from '../lib/format';
import { ratingInfo } from '../lib/rating';
import { useStore } from '../state/store';
import { MiniGauge } from './Gauge';
import { Bell } from './icons';

type SortKey = 'upside' | 'pe' | 'rating';
const SORTS: [SortKey, string][] = [['upside', 'Most upside'], ['pe', 'Cheapest'], ['rating', 'Best rated']];

export function StockTable({ stocks, selected, onPick, mounted, title }: {
  stocks: Stock[];
  selected: string;
  onPick: (ticker: string) => void;
  mounted: boolean;
  title: string;
}) {
  const { watch, toggleWatch } = useStore();
  const [sort, setSort] = useState<SortKey>('upside');
  const rows = stocks
    .map((s) => ({ s, info: ratingInfo(s.counts), up: upside(s), prem: premium(s) }))
    .sort((a, b) => (sort === 'upside' ? b.up - a.up : sort === 'pe' ? a.s.pe - b.s.pe : a.info.score - b.info.score));

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 24px', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h2>{title}</h2>
        <div role="group" aria-label="Sort by" className="seg">
          {SORTS.map(([k, label]) => (
            <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k} className="pill">{label}</button>
          ))}
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Stock</th><th>Price</th><th>Today</th><th>Target</th><th>Upside</th><th>Analyst rating</th>
              <th>Fwd P/E</th><th>vs usual</th><th>PEG</th><th><span className="sr-only">Follow</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ s, info, up, prem }) => {
              const on = !!watch[s.ticker];
              return (
                <tr key={s.ticker} style={{ background: s.ticker === selected ? 'var(--sel)' : undefined }}>
                  <td>
                    <button onClick={() => onPick(s.ticker)} className="plain-btn" style={{ padding: '2px 0', minHeight: 40 }}>
                      <span style={{ display: 'block', fontWeight: 700 }}>{s.ticker}</span>
                      <span className="muted" style={{ display: 'block', fontSize: 13 }}>{s.name}</span>
                    </button>
                  </td>
                  <td className="num">{price(s.price)}</td>
                  <td className="num" style={{ color: s.dayChange >= 0 ? 'var(--up)' : 'var(--dn)' }}>{pct(s.dayChange, 2)}</td>
                  <td className="num">{usd(s.target)}</td>
                  <td className="num" style={{ fontWeight: 700 }}>{pct(up)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
                      <MiniGauge info={info} mounted={mounted} />
                      <span style={{ minWidth: 78, textAlign: 'left', fontWeight: 600, color: info.color }}>{info.label}</span>
                    </div>
                  </td>
                  <td className="num">{s.pe.toFixed(1)}×</td>
                  <td className="num">
                    <span className={`badge ${prem > 0 ? 'down' : 'up'}`}>{sign(prem, 0)}% {prem > 0 ? 'pricier' : 'cheaper'}</span>
                  </td>
                  <td className="num">{s.peg.toFixed(1)}</td>
                  <td>
                    <button onClick={() => toggleWatch(s.ticker)} aria-label={(on ? 'Stop following ' : 'Follow ') + s.ticker} aria-pressed={on}
                      className="icon-btn pill" style={{ background: on ? 'var(--alert-tint)' : 'var(--soft)' }}>
                      <Bell style={{ fill: on ? 'var(--accent)' : 'none', stroke: on ? 'var(--accent)' : 'var(--mute)' }} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
