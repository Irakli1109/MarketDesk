import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertsPanel } from '../components/AlertsPanel';
import { RatingGauge, RatingSummary, useMounted } from '../components/Gauge';
import { Footer, Header } from '../components/Header';
import { ChevronRight, Info } from '../components/icons';
import { StockTable } from '../components/StockTable';
import { UpsideChart } from '../components/UpsideChart';
import { AS_OF, STOCKS, upside } from '../data/stocks';
import { numberWord } from '../lib/format';
import { ratingInfo } from '../lib/rating';

export default function Valuations() {
  const mounted = useMounted();
  const [sel, setSel] = useState('NVDA');
  const stock = STOCKS.find((s) => s.ticker === sel) ?? STOCKS[0];
  const info = ratingInfo(stock.counts);
  const avgUpside = STOCKS.reduce((sum, s) => sum + upside(s), 0) / STOCKS.length;
  const count = numberWord(STOCKS.length);

  return (
    <>
      <Header />
      <main>
        <section className="rise hero" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ flex: '1 1 460px' }}>
            <h1 style={{ fontSize: 42, lineHeight: 1.08, fontWeight: 700, letterSpacing: '-0.02em' }}>
              Analysts see {avgUpside.toFixed(1)}% average upside
            </h1>
            <p className="muted" style={{ margin: '12px 0 0', fontSize: 17, maxWidth: 620, lineHeight: 1.55 }}>
              What Wall Street analysts think of the {count} stocks you follow, and how much you pay for them today.
            </p>
          </div>
          <div style={{ flex: '1 1 380px', display: 'flex', gap: 14, alignItems: 'flex-start', background: 'var(--buy-tint)', borderRadius: 20, padding: '16px 18px' }}>
            <Info style={{ stroke: 'var(--buy-t)', flex: 'none', marginTop: 2 }} />
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: 'var(--ink2)' }}>
              <b>New here?</b> Start with the dial. It sums up every analyst's call on a stock: the further right the needle,
              the more of them say buy. Tap a ticker to switch stocks.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="card rise lift" style={{ flex: '1 1 400px', animationDelay: '80ms' }}>
            <div className="card-head">
              <h2>Analyst rating</h2>
              <span className="muted" style={{ fontSize: 13 }}>{info.analysts} analysts · {AS_OF}</span>
            </div>
            <div role="group" aria-label="Choose a stock" className="chips" style={{ marginTop: 14 }}>
              {STOCKS.map((s) => (
                <button key={s.ticker} onClick={() => setSel(s.ticker)} aria-pressed={s.ticker === sel} className="chip pill">{s.ticker}</button>
              ))}
            </div>
            <RatingGauge info={info} mounted={mounted}
              aria={`${stock.ticker} analyst rating: ${info.label}, average score ${info.score.toFixed(2)} from ${info.analysts} analysts`} />
            <RatingSummary info={info} note={`Average score ${info.score.toFixed(2)} from 1 (strong buy) to 5 (strong sell)`} />
            <Link to={`/stock/${stock.ticker}`} className="btn btn-soft pill" style={{ marginTop: 14 }}>
              See {stock.ticker} details<ChevronRight />
            </Link>
          </div>

          <div className="card rise lift" style={{ flex: '2 1 560px', animationDelay: '160ms' }}>
            <h2>How far could each stock go?</h2>
            <p className="muted" style={{ margin: '6px 0 0', fontSize: 14 }}>Distance from today's price to what analysts expect in 12 months.</p>
            <UpsideChart stocks={STOCKS} selected={sel} onPick={setSel} mounted={mounted} />
          </div>
        </section>

        <section className="section last">
          <div className="card rise" style={{ flex: '999 1 760px', animationDelay: '240ms' }}>
            <StockTable stocks={STOCKS} selected={sel} onPick={setSel} mounted={mounted} title={`All ${count} at a glance`} />
            <Glossary />
          </div>
          <aside className="card rise" style={{ flex: '1 1 320px', animationDelay: '320ms' }}>
            <AlertsPanel newAlertTicker={sel} />
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}

const TERMS: [string, string][] = [
  ['Target', 'The average price analysts expect in 12 months.'],
  ['Upside', "How far that target is above today's price."],
  ['Analyst rating', "The average of every analyst's buy, hold or sell call, shown as a dial."],
  ['Fwd P/E', "Price divided by next year's expected profit per share. Lower usually means cheaper."],
  ['vs usual', "Today's P/E compared with its own 5-year average: a discount is cheaper than usual."],
  ['PEG', 'P/E divided by expected growth. Around 1 is often read as fairly priced.'],
];

function Glossary() {
  return (
    <details style={{ marginTop: 12, background: 'var(--soft2)', borderRadius: 16, padding: '4px 16px' }}>
      <summary style={{ cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center', fontWeight: 600, fontSize: 15 }}>
        New to these terms? A quick guide
      </summary>
      <dl style={{ margin: '4px 0 14px', display: 'grid', gridTemplateColumns: 'minmax(0, 150px) minmax(0, 1fr)', gap: '8px 16px', fontSize: 14, lineHeight: 1.5 }}>
        {TERMS.map(([t, d]) => (
          <div key={t} style={{ display: 'contents' }}>
            <dt style={{ fontWeight: 600 }}>{t}</dt>
            <dd style={{ margin: 0, color: 'var(--ink2)' }}>{d}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
