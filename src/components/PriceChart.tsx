import { useMemo, useState, type PointerEvent } from 'react';
import { TODAY, priceSeries, type Stock } from '../data/stocks';
import { price, usd } from '../lib/format';

const TFS = {
  '1M': { count: 22, days: 30, word: 'month' },
  '3M': { count: 64, days: 91, word: '3 months' },
  '6M': { count: 127, days: 182, word: '6 months' },
  '1Y': { count: 253, days: 365, word: 'year' },
} as const;
type Tf = keyof typeof TFS;

const P = 60; // plotted points
const Y_TOP = 16, Y_BOT = 318, X0 = 24, X_FAR = 760;
const r1 = (v: number) => v.toFixed(1);

/** Price line for a period, with a fan out to the low / average / high 12-month targets. */
export function PriceChart({ stock }: { stock: Stock }) {
  const [tf, setTf] = useState<Tf>('1Y');
  const [showT, setShowT] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const series = useMemo(() => priceSeries(stock), [stock]);
  const { count, days, word } = TFS[tf];

  const c = useMemo(() => {
    const NOW = stock.price, TH = stock.targetHigh, TA = stock.target, TL = stock.targetLow;
    const slice = series.slice(series.length - count);
    const pts = Array.from({ length: P }, (_, k) => {
      const q = (k / (P - 1)) * (count - 1), a = Math.floor(q), b = Math.min(count - 1, a + 1);
      return slice[a] + (slice[b] - slice[a]) * (q - a);
    });
    let lo = Math.min(...pts), hi = Math.max(...pts);
    if (showT) { lo = Math.min(lo, TL); hi = Math.max(hi, TH); }
    const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
    const xEnd = showT ? 540 : X_FAR;
    const yv = (p: number) => Y_BOT - ((p - lo) / (hi - lo)) * (Y_BOT - Y_TOP);
    const xv = (k: number) => X0 + (k / (P - 1)) * (xEnd - X0);
    const XY = pts.map((p, k) => [xv(k), yv(p)]);

    let line = `M${r1(XY[0][0])} ${r1(XY[0][1])}`;
    for (let i = 0; i < P - 1; i++) {
      const a = XY[i - 1] || XY[i], b = XY[i], cc = XY[i + 1], d = XY[i + 2] || cc;
      line += ` C${r1(b[0] + (cc[0] - a[0]) / 6)} ${r1(b[1] + (cc[1] - a[1]) / 6)} ${r1(cc[0] - (d[0] - b[0]) / 6)} ${r1(cc[1] - (d[1] - b[1]) / 6)} ${r1(cc[0])} ${r1(cc[1])}`;
    }
    const area = `${line} L${r1(xEnd)} ${Y_BOT} L${X0} ${Y_BOT} Z`;

    const change = (NOW / pts[0] - 1) * 100, up = change >= 0;

    const rough = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= rough) ?? 10) * mag;
    const grid: { y: number; label: string }[] = [];
    for (let g = Math.ceil(lo / step) * step; g <= hi; g += step) {
      grid.push({ y: yv(g), label: '$' + (step < 1 ? g.toFixed(2) : step % 1 ? g.toFixed(1) : Math.round(g)) });
    }

    const fan = { x0: xEnd, y0: yv(NOW), yH: yv(TH), yA: yv(TA), yL: yv(TL) };
    let pills = [{ label: `Now ${price(NOW)}`, y: yv(NOW), bg: 'var(--inv-bg)', fg: 'var(--inv-fg)' }];
    if (showT) {
      pills = pills.concat([
        { label: `High ${usd(TH)}`, y: yv(TH), bg: 'var(--buy)', fg: '#ffffff' },
        { label: `Avg ${usd(TA)}`, y: yv(TA), bg: 'var(--accent)', fg: '#ffffff' },
        { label: `Low ${usd(TL)}`, y: yv(TL), bg: 'var(--sell)', fg: '#ffffff' },
      ]);
    }
    const ordered = pills.slice().sort((a, b) => a.y - b.y);
    for (let i = 1; i < ordered.length; i++) if (ordered[i].y - ordered[i - 1].y < 30) ordered[i].y = ordered[i - 1].y + 30;

    const dateAt = (f: number, full?: boolean) => {
      const dt = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - Math.round(days * (1 - f)));
      return dt.toLocaleDateString('en-US', full ? { month: 'short', day: 'numeric', year: 'numeric' } : days > 100 ? { month: 'short' } : { month: 'short', day: 'numeric' });
    };
    type Anchor = 'start' | 'middle' | 'end';
    const xlabels: { x: number; label: string; anchor: Anchor }[] = [0, 0.25, 0.5, 0.75]
      .map((f) => ({ x: xv(f * (P - 1)), label: dateAt(f), anchor: (f === 0 ? 'start' : 'middle') as Anchor }))
      .concat([{ x: xEnd, label: 'Today', anchor: showT ? 'middle' : 'end' }]);
    if (showT) xlabels.push({ x: X_FAR, label: 'In 12 months', anchor: 'end' });

    return { pts, XY, line, area, change, up, grid, fan, pills, xlabels, xEnd, dateAt };
  }, [series, stock, count, days, showT]);

  const lineColor = c.up ? 'var(--buy)' : 'var(--sell)';
  const hv = hover == null ? null : Math.min(P - 1, Math.max(0, hover));
  const NOW = stock.price;

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rc = e.currentTarget.getBoundingClientRect();
    if (!rc.width) return;
    const k = Math.round(Math.min(1, Math.max(0, (e.clientX - rc.left) / rc.width)) * (P - 1));
    if (k !== hover) setHover(k);
  };

  const chartAria = `${stock.ticker} price over the past ${word}, ${c.up ? '+' : '−'}${Math.abs(c.change).toFixed(1)}%` +
    (showT ? `, with analyst targets: low ${usd(stock.targetLow)}, average ${usd(stock.target)}, high ${usd(stock.targetHigh)}` : '');

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 20px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Price and analyst targets</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <span className={`badge num ${c.up ? 'up' : 'down'}`} style={{ fontSize: 14, fontWeight: 700 }}>
              {c.up ? '+' : '−'}{Math.abs(c.change).toFixed(1)}%
            </span>
            <span className="muted" style={{ fontSize: 14 }}>over the past {word}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div role="group" aria-label="Time range" className="seg">
            {(Object.keys(TFS) as Tf[]).map((k) => (
              <button key={k} onClick={() => { setTf(k); setHover(null); }} aria-pressed={tf === k} className="pill">{k}</button>
            ))}
          </div>
          <button onClick={() => { setShowT(!showT); setHover(null); }} aria-pressed={showT} className="btn pill"
            style={{ fontSize: 14, background: showT ? 'var(--soft)' : 'transparent' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)', opacity: showT ? 1 : 0.35 }} />
            Analyst targets
          </button>
        </div>
      </div>

      <div style={{ position: 'relative', marginTop: 18 }}>
        <svg viewBox="0 0 900 360" role="img" aria-label={chartAria} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
          <defs>
            <linearGradient id="md-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: lineColor, stopOpacity: 0.3 }} />
              <stop offset="100%" style={{ stopColor: lineColor, stopOpacity: 0 }} />
            </linearGradient>
            <linearGradient id="md-fan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: 'var(--accent)', stopOpacity: 0.03 }} />
              <stop offset="100%" style={{ stopColor: 'var(--accent)', stopOpacity: 0.18 }} />
            </linearGradient>
          </defs>
          {c.grid.map((g) => (
            <g key={g.label}>
              <line x1={X0} x2={X_FAR} y1={r1(g.y)} y2={r1(g.y)} style={{ stroke: 'var(--grid)', strokeWidth: 1, strokeDasharray: '2 6' }} />
              <text x={X0} y={r1(g.y - 6)} fontSize="12" style={{ fill: 'var(--mute)' }}>{g.label}</text>
            </g>
          ))}
          <g style={{ opacity: showT ? 1 : 0, transition: 'opacity .6s ease' }}>
            <polygon points={`${r1(c.fan.x0)},${r1(c.fan.y0)} ${X_FAR},${r1(c.fan.yH)} ${X_FAR},${r1(c.fan.yL)}`} fill="url(#md-fan)" />
            <line x1={c.fan.x0} y1={c.fan.y0} x2={X_FAR} y2={c.fan.yH} style={{ stroke: 'var(--buy)', strokeWidth: 1.5, strokeDasharray: '5 6' }} />
            <line x1={c.fan.x0} y1={c.fan.y0} x2={X_FAR} y2={c.fan.yL} style={{ stroke: 'var(--sell)', strokeWidth: 1.5, strokeDasharray: '5 6' }} />
            <line x1={c.fan.x0} y1={c.fan.y0} x2={X_FAR} y2={c.fan.yA} strokeLinecap="round" style={{ stroke: 'var(--accent)', strokeWidth: 2.5 }} />
            <circle cx={X_FAR} cy={c.fan.yH} r="4" style={{ fill: 'var(--buy)' }} />
            <circle cx={X_FAR} cy={c.fan.yA} r="5" style={{ fill: 'var(--accent)' }} />
            <circle cx={X_FAR} cy={c.fan.yL} r="4" style={{ fill: 'var(--sell)' }} />
            <line x1={c.fan.x0} x2={c.fan.x0} y1={Y_TOP} y2={Y_BOT} style={{ stroke: 'var(--grid0)', strokeWidth: 1, strokeDasharray: '3 5' }} />
          </g>
          <path d={c.area} fill="url(#md-area)" className="areafade" />
          <path className="draw" pathLength={1} d={c.line} strokeLinejoin="round" strokeLinecap="round"
            style={{ fill: 'none', stroke: lineColor, strokeWidth: 3, transition: 'stroke .6s ease' }} />
          {hv != null && (
            <g>
              <line x1={c.XY[hv][0]} x2={c.XY[hv][0]} y1={Y_TOP} y2={Y_BOT} style={{ stroke: 'var(--mute)', strokeWidth: 1, strokeDasharray: '3 4' }} />
              <line x1={X0} x2={X_FAR} y1={c.XY[hv][1]} y2={c.XY[hv][1]} style={{ stroke: 'var(--mute)', strokeWidth: 1, strokeDasharray: '3 4', opacity: 0.5 }} />
              <circle cx={c.XY[hv][0]} cy={c.XY[hv][1]} r="7" style={{ fill: 'var(--card)', stroke: lineColor, strokeWidth: 3 }} />
            </g>
          )}
          <circle className="pulse" cx={c.XY[P - 1][0]} cy={c.XY[P - 1][1]} r="6" style={{ fill: lineColor }} />
          <circle cx={c.XY[P - 1][0]} cy={c.XY[P - 1][1]} r="6" style={{ fill: lineColor, stroke: 'var(--card)', strokeWidth: 3 }} />
          {c.pills.map((pl) => (
            <g key={pl.label} style={{ transform: `translate(0px, ${r1(pl.y)}px)`, transition: 'transform .8s cubic-bezier(.2,.8,.2,1)' }}>
              <rect x="772" y="-13" width="112" height="26" rx="13" style={{ fill: pl.bg }} />
              <text x="828" y="4.5" textAnchor="middle" fontSize="12.5" fontWeight="700" style={{ fill: pl.fg }}>{pl.label}</text>
            </g>
          ))}
          {c.xlabels.map((xl) => (
            <text key={xl.label + xl.x} x={r1(xl.x)} y="346" textAnchor={xl.anchor} fontSize="12" style={{ fill: 'var(--mute)' }}>{xl.label}</text>
          ))}
          <rect x={X0} y="0" width={r1(c.xEnd - X0)} height="330" fill="transparent" onPointerMove={onMove}
            onPointerLeave={() => setHover(null)} style={{ cursor: 'crosshair' }} />
        </svg>
        {hv != null && (
          <div style={{
            position: 'absolute', left: `${(c.XY[hv][0] / 900) * 100}%`, top: `${(c.XY[hv][1] / 360) * 100}%`,
            transform: 'translate(-50%, calc(-100% - 16px))', background: 'var(--inv-bg)', color: 'var(--inv-fg)',
            borderRadius: 14, padding: '8px 12px', pointerEvents: 'none', whiteSpace: 'nowrap', boxShadow: 'var(--shadow)', fontSize: 13,
          }}>
            <div style={{ opacity: 0.75 }}>{c.dateAt(hv / (P - 1), true)}</div>
            <div className="num" style={{ fontWeight: 700, fontSize: 16 }}>{price(c.pts[hv])}</div>
            <div className="num" style={{ opacity: 0.75 }}>
              {hv === P - 1 ? 'Today' : `Today is ${NOW >= c.pts[hv] ? '+' : '−'}${Math.abs((NOW / c.pts[hv] - 1) * 100).toFixed(1)}% from here`}
            </div>
          </div>
        )}
      </div>
      <p className="muted" style={{ margin: '8px 0 0', fontSize: 13 }}>
        Move over the line to see any day's price. The line turns green when the price is up over the period and red when it's down.
      </p>
    </>
  );
}
