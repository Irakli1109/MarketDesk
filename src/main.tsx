import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './state/store';
import Valuations from './pages/Valuations';
import StockDetail from './pages/StockDetail';
import Alerts from './pages/Alerts';
import ComingSoon from './pages/ComingSoon';
import './styles.css';

/** New page starts at the top, unless the link points at a section (#alerts). */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Valuations />} />
          <Route path="/stock/:ticker" element={<StockDetail />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/news" element={<ComingSoon title="News" blurb="Headlines that move the stocks you follow will show up here." />} />
          <Route path="/crypto" element={<ComingSoon title="Crypto" blurb="Prices and sentiment for major coins will show up here." />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  </StrictMode>,
);
