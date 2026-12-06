# MarketDesk
Desk view of Market Changes &amp; News

A React + TypeScript app built from the **Market Desk v2** design prototype: analyst valuations, price targets and alerts for a watchlist of stocks.

> All figures are sample data for layout only, not real prices, targets or ratings. Not investment advice.

## Run it

```powershell
npm install
npm run dev
```

Then open http://localhost:5173. Other scripts: `npm run build` (typecheck + production build into `dist/`), `npm run preview`, `npm run typecheck`.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds the app and publishes it to GitHub Pages on every push to `main`. It can also be started by hand from the Actions tab.

One-time setup: in the repo on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**. The site is then served at `https://<user>.github.io/<repo>/`.

How it works:
- The workflow sets `BASE_PATH=/<repo>/`. Vite prefixes asset URLs with it, and the router uses it as its basename. Locally it defaults to `/`.
- The build also writes `dist/404.html`, a copy of `index.html`. A direct link such as `/MarketDesk/stock/NVDA` isn't a real file, so Pages serves `404.html`. The app then loads and shows the right page.

To deploy somewhere served at the domain root (a custom domain or a `<user>.github.io` repo), set `BASE_PATH` to `/` in the workflow.

## Routes

| Route | What it shows |
| --- | --- |
| `/` | Valuations: analyst rating dial, upside range chart, sortable table with follow bells, alerts summary |
| `/stock/:ticker` | Stock detail: rating now vs 1/3 months ago, price chart with target fan and hover tooltip, monthly rating mix, analyst moves, P/E vs 5-year range, alert form |
| `/alerts` | All alerts: triggered today, watching (pause or delete), create new |
| `/news`, `/crypto` | Placeholders, as in the design |

## Structure

```
src/
  data/stocks.ts        sample stock data, derived metrics, sample price history
  lib/rating.ts         analyst score, gauge geometry and colours
  lib/alerts.ts         alert model and evaluation against current figures
  lib/format.ts         number / price formatting
  state/store.tsx       theme, followed stocks and alerts (saved to localStorage)
  components/           Header, gauges, charts, table, switch, icons
  pages/                Valuations, StockDetail, Alerts, ComingSoon
  styles.css            light/dark theme tokens and shared styles
```

To use live data, replace `src/data/stocks.ts` with a market-data client that returns the same `Stock` shape.
