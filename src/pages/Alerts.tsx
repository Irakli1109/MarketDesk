import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Footer, Header } from '../components/Header';
import { ChevronRight, Plus, Trash } from '../components/icons';
import { Switch } from '../components/Switch';
import { STOCKS } from '../data/stocks';
import { alertSubline, describeAll } from '../lib/alerts';
import { useStore } from '../state/store';

export default function Alerts() {
  const { alerts, toggleAlert, removeAlert } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'all' | 'triggered'>('all');
  const [ticker, setTicker] = useState(STOCKS[0].ticker);
  const { views, triggered, watching } = describeAll(alerts);

  return (
    <>
      <Header />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '32px 20px 40px' }}>
        <h1 className="rise" style={{ fontSize: 38, lineHeight: 1.05, fontWeight: 700, letterSpacing: '-0.02em' }}>Alerts</h1>

        <div role="group" aria-label="Show" className="seg rise" style={{ marginTop: 16, width: '100%', flexWrap: 'nowrap' }}>
          <button onClick={() => setTab('all')} aria-pressed={tab === 'all'} style={{ flex: 1 }}>All alerts ({views.length})</button>
          <button onClick={() => setTab('triggered')} aria-pressed={tab === 'triggered'} style={{ flex: 1 }}>Triggered ({triggered.length})</button>
        </div>

        <div className="card rise" style={{ marginTop: 16, animationDelay: '80ms' }}>
          <div className="list-label" style={{ marginTop: 0 }}>Triggered today</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {triggered.length === 0 && <p className="muted" style={{ margin: 0, fontSize: 14 }}>Nothing has gone off yet.</p>}
            {triggered.map((v) => (
              <Link key={v.alert.id} to={`/stock/${v.stock.ticker}`} className="alert-item hot lift">
                <span className="alert-dot" />
                <span style={{ flex: 1 }}>
                  <span className="alert-title" style={{ display: 'block', fontSize: 16 }}>{v.title}</span>
                  <span className="alert-sub num" style={{ display: 'block' }}>Now {v.now} · {v.time}</span>
                </span>
                <ChevronRight style={{ marginTop: 4, color: 'var(--mute)' }} />
              </Link>
            ))}
          </div>

          {tab === 'all' && (
            <>
              <div className="list-label">Watching</div>
              {watching.length === 0 ? (
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>No other alerts.</p>
              ) : (
                <div className="watch-list">
                  {watching.map((v) => (
                    <div key={v.alert.id} className="watch-row">
                      <Link to={`/stock/${v.stock.ticker}#alerts`} style={{ flex: 1, minWidth: 0, textDecoration: 'none' }}>
                        <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{v.title}</span>
                        <span className="num muted" style={{ display: 'block', fontSize: 12 }}>{alertSubline(v)}</span>
                      </Link>
                      <Switch checked={v.alert.enabled} label={v.title} onChange={() => toggleAlert(v.alert.id)} />
                      <button onClick={() => removeAlert(v.alert.id)} aria-label={`Delete ${v.title}`} className="icon-btn pill" style={{ background: 'transparent', color: 'var(--mute)' }}>
                        <Trash />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <form className="card rise" onSubmit={(e) => { e.preventDefault(); navigate(`/stock/${ticker}#alerts`); }}
          style={{ marginTop: 16, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', animationDelay: '160ms' }}>
          <label htmlFor="new-alert-ticker" style={{ fontWeight: 600 }}>New alert for</label>
          <select id="new-alert-ticker" value={ticker} onChange={(e) => setTicker(e.target.value)}>
            {STOCKS.map((s) => <option key={s.ticker} value={s.ticker}>{s.ticker} · {s.name}</option>)}
          </select>
          <button type="submit" className="btn btn-inv pill" style={{ flex: '1 1 160px' }}><Plus />New alert</button>
        </form>
        <p className="muted" style={{ margin: '14px 0 0', fontSize: 13, textAlign: 'center' }}>
          Alerts are checked against the sample figures and saved in this browser.
        </p>
      </main>
      <Footer />
    </>
  );
}
