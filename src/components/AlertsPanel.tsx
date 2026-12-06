import { Link } from 'react-router-dom';
import { describeAll } from '../lib/alerts';
import { useStore } from '../state/store';

/** Sidebar summary: alerts that went off first, then up to four in total. */
export function AlertsPanel({ newAlertTicker }: { newAlertTicker: string }) {
  const { alerts } = useStore();
  const { triggered, watching } = describeAll(alerts);
  const shown = [...triggered, ...watching.filter((v) => v.alert.enabled)].slice(0, 4);

  return (
    <>
      <div className="card-head">
        <h2><Link to="/alerts" style={{ textDecoration: 'none' }}>Alerts</Link></h2>
        <span className="muted" style={{ fontSize: 13 }}>
          {triggered.length ? `${triggered.length} went off today` : 'Nothing went off today'}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
        {shown.length === 0 && <p className="muted" style={{ margin: 0, fontSize: 14 }}>No alerts yet.</p>}
        {shown.map((v) => (
          <Link key={v.alert.id} to={`/stock/${v.stock.ticker}`} className={`alert-item ${v.triggered ? 'hot lift' : ''}`}>
            <span className="alert-dot" />
            <div>
              <div className="alert-title">{v.title}</div>
              <div className="alert-sub num">
                {v.triggered ? `${v.time} · now ${v.now}` : v.now ? `Watching · now ${v.now}` : `Watching for ${v.watches?.toLowerCase()}`}
              </div>
            </div>
          </Link>
        ))}
      </div>
      <Link to={`/stock/${newAlertTicker}#alerts`} className="btn btn-inv pill" style={{ marginTop: 14 }}>New alert for {newAlertTicker}</Link>
      <p className="muted" style={{ margin: '14px 0 0', fontSize: 13, textAlign: 'center' }}>Tap the bell on any row to follow a stock.</p>
    </>
  );
}
