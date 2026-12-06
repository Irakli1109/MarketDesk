import { useEffect, useState } from 'react';
import { GAUGE_PATHS, SEG_COLORS, needleDeg, type RatingInfo } from '../lib/rating';

/** True shortly after mount, so values can animate in from their resting state. */
export function useMounted(delay = 120) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return mounted;
}

const needleStyle = (deg: number) => ({
  transformBox: 'view-box' as const,
  transformOrigin: '200px 170px',
  transform: `rotate(${deg.toFixed(1)}deg)`,
  transition: 'transform 1.3s cubic-bezier(.34,1.25,.5,1)',
});

/** Half-circle dial: the further right the needle, the more analysts say buy. */
export function RatingGauge({ info, aria, mounted }: { info: RatingInfo; aria: string; mounted: boolean }) {
  return (
    <svg viewBox="0 0 400 200" role="img" aria-label={aria} className="gauge">
      {GAUGE_PATHS.map((d, i) => (
        <path key={i} d={d} style={{ fill: SEG_COLORS[i], opacity: i === info.level ? 1 : 0.55, transition: 'opacity .6s ease' }} />
      ))}
      <g fontSize="13" style={{ fill: 'var(--mute)' }}>
        <text x="66" y="128" textAnchor="end">Strong sell</text>
        <text x="116" y="56" textAnchor="end">Sell</text>
        <text x="200" y="26" textAnchor="middle">Hold</text>
        <text x="284" y="56">Buy</text>
        <text x="334" y="128">Strong buy</text>
      </g>
      <g style={needleStyle(mounted ? needleDeg(info.score) : -90)}>
        <path d="M196 170 L200 66 L204 170 Z" style={{ fill: 'var(--ink)' }} />
      </g>
      <circle cx="200" cy="170" r="11" style={{ fill: 'var(--ink)' }} />
      <circle cx="200" cy="170" r="4" style={{ fill: 'var(--card)' }} />
    </svg>
  );
}

export function MiniGauge({ info, mounted }: { info: RatingInfo; mounted: boolean }) {
  return (
    <svg viewBox="0 0 400 200" width="58" height="29" aria-hidden="true" style={{ flex: 'none' }}>
      {GAUGE_PATHS.map((d, i) => <path key={i} d={d} style={{ fill: SEG_COLORS[i] }} />)}
      <g style={needleStyle(mounted ? needleDeg(info.score) : -90)}>
        <path d="M188 170 L200 60 L212 170 Z" style={{ fill: 'var(--ink)' }} />
      </g>
      <circle cx="200" cy="170" r="22" style={{ fill: 'var(--ink)' }} />
    </svg>
  );
}

export function RatingSummary({ info, note }: { info: RatingInfo; note: string }) {
  return (
    <>
      <div style={{ textAlign: 'center', marginTop: 4 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: info.color, transition: 'color .6s ease' }}>{info.label}</div>
        <div className="muted" style={{ fontSize: 14, marginTop: 2 }}>{note}</div>
      </div>
      <div className="counts">
        <div style={{ background: 'var(--sell-tint)' }}>
          <div className="k" style={{ color: 'var(--sell-t2)' }}>Sell</div>
          <div className="v num" style={{ color: 'var(--sell-t)' }}>{info.sell}</div>
        </div>
        <div style={{ background: 'var(--soft)' }}>
          <div className="k muted">Hold</div>
          <div className="v num">{info.hold}</div>
        </div>
        <div style={{ background: 'var(--buy-tint)' }}>
          <div className="k" style={{ color: 'var(--buy-t2)' }}>Buy</div>
          <div className="v num" style={{ color: 'var(--buy-t)' }}>{info.buy}</div>
        </div>
      </div>
    </>
  );
}
