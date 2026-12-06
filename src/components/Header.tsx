import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../state/store';
import { ChevronLeft, Moon, Sun } from './icons';

const SECTIONS = [
  { to: '/', label: 'Valuations', end: true },
  { to: '/news', label: 'News' },
  { to: '/crypto', label: 'Crypto' },
  { to: '/alerts', label: 'Alerts' },
];

/** Site header: section nav, or a back link on a stock's page. */
export function Header({ back }: { back?: boolean }) {
  const { dark, toggleTheme } = useStore();
  return (
    <header className="site-header">
      <Link to="/" className="logo"><span className="logo-dot" />Market Desk</Link>
      {back ? (
        <>
          <Link to="/" className="btn btn-soft pill"><ChevronLeft />All stocks</Link>
          <span style={{ flex: 1 }} />
        </>
      ) : (
        <nav aria-label="Sections" className="nav">
          {SECTIONS.map((s) => (
            <NavLink key={s.to} to={s.to} end={s.end} className="pill">{s.label}</NavLink>
          ))}
        </nav>
      )}
      <button onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className="icon-btn pill">
        {dark ? <Sun /> : <Moon />}
      </button>
      <span className="tag">Sample figures for layout</span>
    </header>
  );
}

export function Footer({ children }: { children?: string }) {
  return (
    <footer className="footer">
      {children ?? 'Sample figures for layout only, not real prices, targets or ratings.'} Not investment advice.
    </footer>
  );
}
