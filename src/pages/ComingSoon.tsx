import { Link } from 'react-router-dom';
import { Footer, Header } from '../components/Header';

export default function ComingSoon({ title, blurb }: { title: string; blurb: string }) {
  return (
    <>
      <Header />
      <main style={{ padding: '36px 40px 40px' }}>
        <div className="card rise" style={{ maxWidth: 640 }}>
          <span className="tag">Coming soon</span>
          <h1 style={{ marginTop: 14, fontSize: 34, fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</h1>
          <p className="muted" style={{ fontSize: 16, lineHeight: 1.55 }}>{blurb}</p>
          <Link to="/" className="btn btn-soft pill" style={{ width: 'fit-content' }}>Back to valuations</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
