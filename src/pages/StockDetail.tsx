import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { RatingGauge, RatingSummary, useMounted } from '../components/Gauge';
import { Footer, Header } from '../components/Header';
import { PriceChart } from '../components/PriceChart';
import { Switch } from '../components/Switch';
import { HISTORY_MONTHS, analystMoves, getStock, premium, upside, type Stock } from '../data/stocks';
import type { AlertKind } from '../lib/alerts';
import { pct, price, usd } from '../lib/format';
import { BAR_COLORS, ratingInfo } from '../lib/rating';
import { useStore, type AlertSpec } from '../state/store';

export default function StockDetail() {
  const { ticker } = useParams();
  const stock = getStock(ticker);
  if (!stock) return <Navigate to="/" replace />;
  // Keyed so all local state resets when moving between stocks.
  return <Detail key={stock.ticker} stock={stock} />;
}

const VIEWS: [number, string][] = [[0, 'Now'], [1, '1 month ago'], [3, '3 months ago']];

function Detail({ stock: s }: { stock: Stock }) {
  const mounted = useMounted();
  const { hash } = useLocation();
  const [view, setView] = useState(0);
  const now = ratingInfo(s.counts);
  const cur = ratingInfo(s.history[view]);

  useEffect(() => {
    document.title = `${s.ticker} · Market Desk`;
    if (hash === '#alerts') document.getElementById('alerts')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return () => { document.title = 'Market Desk'; };
  }, [s.ticker, hash]);

  return (
    <>
      <Header back />
      <main>
        <section className="rise hero" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 32px', alignItems: 'flex-end' }}>
          <div>
            <div className="muted" style={{ fontSize: 15 }}>{s.ticker} · {s.exchange} · {s.sector}</div>
            <h1 style={{ margin: '4px 0 0', fontSize: 46, lineHeight: 1.05, fontWeight: 700, letterSpacing: '-0.02em' }}>{s.name}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <span className="num" style={{ fontSize: 38, fontWeight: 700 }}>{price(s.price)}</span>
            <span className={`badge num ${s.dayChange >= 0 ? 'up' : 'down'}`} style={{ fontSize: 15 }}>{pct(s.dayChange, 2)} today</span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginLeft: 'auto' }}>
            <Kpi label="Upside to target" value={pct(upside(s))} />
            <Kpi label="Analysts say" value={now.label} color={now.color} />
            <Kpi label="Fwd P/E" value={`${s.pe.toFixed(1)}×`} />
          </div>
        </section>

        <section className="section">
          <div className="card rise lift" style={{ flex: '1 1 400px', animationDelay: '80ms' }}>
            <div className="card-head">
              <h2>Analyst rating</h2>
              <span className="muted" style={{ fontSize: 13 }}>{cur.analysts} analysts · {HISTORY_MONTHS[view]}</span>
            </div>
            <div role="group" aria-label="Compare with" className="seg" style={{ marginTop: 14 }}>
              {VIEWS.map(([k, label]) => (
                <button key={k} onClick={() => setView(k)} aria-pressed={view === k} className="pill">{label}</button>
              ))}
            </div>
            <RatingGauge info={cur} mounted={mounted}
              aria={`${s.ticker} analyst rating ${HISTORY_MONTHS[view]}: ${cur.label}, ${cur.buy} buy, ${cur.hold} hold, ${cur.sell} sell`} />
            <RatingSummary info={cur} note={`Average score ${cur.score.toFixed(2)} in ${HISTORY_MONTHS[view]} (1 = strong buy, 5 = strong sell)`} />
          </div>
          <div className="card rise lift" style={{ flex: '2 1 560px', animationDelay: '160ms' }}>
            <PriceChart stock={s} />
          </div>
        </section>

        <section className="section last">
          <div className="stack" style={{ flex: '999 1 640px' }}>
            <div className="card rise" style={{ animationDelay: '240ms' }}>
              <h2>How the calls changed, month by month</h2>
              <MonthBars stock={s} mounted={mounted} />
            </div>
            <div className="card rise" style={{ animationDelay: '320ms' }}>
              <h2>Latest analyst moves</h2>
              <Moves stock={s} />
            </div>
          </div>
          <div className="stack" style={{ flex: '1 1 360px' }}>
            <div className="card rise" style={{ animationDelay: '280ms' }}>
              <Valuation stock={s} mounted={mounted} />
            </div>
            <AlertForm stock={s} />
          </div>
        </section>
      </main>
      <Footer>Sample figures and brokers for layout only, not real data.</Footer>
    </>
  );
}

function Kpi({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ background: 'var(--card)', borderRadius: 18, padding: '12px 16px', boxShadow: 'var(--shadow)' }}>
      <div className="muted" style={{ fontSize: 13 }}>{label}</div>
      <div className="num" style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

const BAR_LEGEND = ['Strong buy', 'Buy', 'Hold', 'Sell'];

function MonthBars({ stock, mounted }: { stock: Stock; mounted: boolean }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
        {stock.history.map((n, mi) => {
          const total = n.reduce((a, b) => a + b, 0);
          return (
            <div key={mi} style={{ display: 'grid', gridTemplateColumns: '76px minmax(0, 1fr) 120px', gap: 14, alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: 14 }}>{HISTORY_MONTHS[mi]}</span>
              <div style={{ display: 'flex', gap: 3, height: 14 }}>
                {n.map((x, i) => x > 0 && (
                  <span key={i} title={`${x}`} style={{
                    display: 'block', height: '100%', borderRadius: 7, background: BAR_COLORS[i],
                    width: `${mounted ? (x / total) * 97 : 0}%`, transition: 'width 1s cubic-bezier(.2,.8,.2,1)',
                  }} />
                ))}
              </div>
              <span className="num muted" style={{ fontSize: 13 }}>{n[0] + n[1]} buy · {n[2]} hold{n[3] + n[4] ? ` · ${n[3] + n[4]} sell` : ''}</span>
            </div>
          );
        })}
      </div>
      <div className="muted" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', fontSize: 13, marginTop: 14 }}>
        {BAR_LEGEND.map((l, i) => (
          <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 4, background: BAR_COLORS[i] }} />{l}
          </span>
        ))}
      </div>
    </>
  );
}

function Moves({ stock }: { stock: Stock }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
      {analystMoves(stock).map((m) => (
        <div key={m.date + m.text} className="lift" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', alignItems: 'center', background: 'var(--soft2)', borderRadius: 16, padding: '12px 16px' }}>
          <span className="num muted" style={{ width: 56, fontSize: 14 }}>{m.date}</span>
          <span style={{ flex: '1 1 160px', fontWeight: 600 }}>{m.text}</span>
          {m.upgrade ? (
            <span className="badge up">Upgrade</span>
          ) : (
            <span className="num" style={{ fontSize: 14 }}>
              {m.from != null && <>{usd(m.from)} → </>}<b>{usd(m.to!)}</b>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function Valuation({ stock: s, mounted }: { stock: Stock; mounted: boolean }) {
  const [lo, hi] = s.peRange;
  const pad = (hi - lo) * 0.105;
  const pos = (v: number) => ((v - (lo - pad)) / (hi - lo + 2 * pad)) * 100;
  const prem = premium(s);
  return (
    <>
      <h2>Is it cheap or pricey?</h2>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 12 }}>
        <span className="num" style={{ fontSize: 34, fontWeight: 700 }}>{s.pe.toFixed(1)}×</span>
        <span className="muted" style={{ fontSize: 14 }}>forward P/E</span>
      </div>
      <span className={`badge ${prem > 0 ? 'down' : 'up'}`} style={{ fontSize: 14, marginTop: 4, padding: '4px 12px' }}>
        {Math.abs(prem).toFixed(0)}% {prem > 0 ? 'pricier' : 'cheaper'} than its usual level
      </span>
      <div style={{ position: 'relative', height: 64, marginTop: 16 }}>
        <div style={{ position: 'absolute', top: 18, height: 10, borderRadius: 5, background: 'linear-gradient(90deg, var(--buy-tint), var(--soft), var(--sell-tint))', left: `${pos(lo)}%`, width: `${pos(hi) - pos(lo)}%` }} />
        <div style={{ position: 'absolute', top: 12, left: `calc(${pos(s.peAvg)}% - 1px)`, width: 2, height: 22, borderRadius: 1, background: 'var(--mute)' }} />
        <div style={{
          position: 'absolute', top: 14, width: 18, height: 18, borderRadius: '50%', background: 'var(--ink)', boxShadow: '0 0 0 3px var(--card)',
          left: `calc(${pos(mounted ? s.pe : s.peAvg)}% - 9px)`, transition: 'left 1.2s cubic-bezier(.34,1.2,.5,1)',
        }} />
        {[[lo, `${lo}×`], [s.peAvg, `usual ${s.peAvg}×`], [hi, `${hi}×`]].map(([v, label]) => (
          <span key={label} className="num muted" style={{ position: 'absolute', top: 40, left: `${pos(v as number)}%`, transform: 'translateX(-50%)', fontSize: 12 }}>{label}</span>
        ))}
      </div>
      <p className="muted" style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.5 }}>
        The bar is its 5-year range. Left of the usual line means cheaper than normal.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 14 }}>
        <div style={{ background: 'var(--soft2)', borderRadius: 16, padding: '12px 14px' }}>
          <div className="muted" style={{ fontSize: 13 }}>PEG ratio</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 700 }}>{s.peg.toFixed(1)}</div>
        </div>
        <div style={{ background: 'var(--soft2)', borderRadius: 16, padding: '12px 14px' }}>
          <div className="muted" style={{ fontSize: 13 }}>Profit growth next yr</div>
          <div className="num" style={{ fontSize: 20, fontWeight: 700 }}>{pct(s.growth, 0)}</div>
        </div>
      </div>
    </>
  );
}

const FORM_KINDS: AlertKind[] = ['priceBelow', 'priceAbove', 'rating', 'targetMove', 'earnings'];
const SWITCHES: [AlertKind, string][] = [
  ['rating', 'An analyst upgrades or downgrades'],
  ['targetMove', 'The average target moves 5% or more'],
  ['earnings', 'The day before earnings'],
];

function AlertForm({ stock: s }: { stock: Stock }) {
  const { alerts, setTickerAlerts } = useStore();
  const navigate = useNavigate();
  const existing = (k: AlertKind) => alerts.find((a) => a.ticker === s.ticker && a.kind === k && a.enabled);
  const hasAny = FORM_KINDS.some((k) => existing(k));

  const [below, setBelow] = useState(() => String(existing('priceBelow')?.value ?? (hasAny ? '' : Math.floor(s.price * 0.94))));
  const [above, setAbove] = useState(() => String(existing('priceAbove')?.value ?? (hasAny ? '' : Math.round(s.price * 1.15))));
  const [sw, setSw] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SWITCHES.map(([k]) => [k, hasAny ? !!existing(k) : k !== 'earnings'])));

  const save = (e: FormEvent) => {
    e.preventDefault();
    const specs: AlertSpec[] = [];
    const b = parseFloat(below), a = parseFloat(above);
    if (b > 0) specs.push({ kind: 'priceBelow', value: b });
    if (a > 0) specs.push({ kind: 'priceAbove', value: a });
    SWITCHES.forEach(([k]) => sw[k] && specs.push({ kind: k }));
    setTickerAlerts(s.ticker, FORM_KINDS, specs);
    navigate('/alerts');
  };

  return (
    <form id="alerts" onSubmit={save} className="card rise" style={{ display: 'flex', flexDirection: 'column', gap: 12, animationDelay: '360ms', scrollMarginTop: 90 }}>
      <h2>Tell me when…</h2>
      <PriceField label="Price drops below" value={below} onChange={setBelow} />
      <PriceField label="Price rises above" value={above} onChange={setAbove} />
      {SWITCHES.map(([k, label]) => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 44 }}>
          <span style={{ fontSize: 15 }}>{label}</span>
          <Switch checked={!!sw[k]} label={label} onChange={(v) => setSw({ ...sw, [k]: v })} />
        </div>
      ))}
      <button type="submit" className="btn btn-inv pill" style={{ marginTop: 4 }}>Save alerts</button>
      <p className="muted" style={{ margin: 0, fontSize: 13, textAlign: 'center' }}>Leave a price empty to skip it.</p>
    </form>
  );
}

function PriceField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 15 }}>
      {label}
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        $<input type="number" min="0" step="any" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
      </span>
    </label>
  );
}
