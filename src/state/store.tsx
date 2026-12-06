import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { Alert, AlertKind } from '../lib/alerts';

const STORAGE_KEY = 'market-desk:v1';

interface State {
  dark: boolean;
  /** Stocks followed with the bell. */
  watch: Record<string, boolean>;
  alerts: Alert[];
}

export interface AlertSpec {
  kind: AlertKind;
  value?: number;
}

type Action =
  | { type: 'toggleTheme' }
  | { type: 'toggleWatch'; ticker: string }
  | { type: 'toggleAlert'; id: string }
  | { type: 'removeAlert'; id: string }
  | { type: 'setTickerAlerts'; ticker: string; kinds: AlertKind[]; specs: AlertSpec[] };

const newId = () => Math.random().toString(36).slice(2, 10);

const todayAt = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.getTime();
};

function seedAlerts(): Alert[] {
  const earlier = todayAt(8, 0) - 86_400_000;
  return [
    { id: newId(), ticker: 'MU', kind: 'upsideAbove', value: 30, enabled: true, createdAt: todayAt(10, 42) },
    { id: newId(), ticker: 'NVDA', kind: 'priceBelow', value: 140, enabled: true, createdAt: todayAt(9, 31) },
    { id: newId(), ticker: 'AAPL', kind: 'rating', enabled: true, createdAt: earlier },
    { id: newId(), ticker: 'MSFT', kind: 'priceAbove', value: 460, enabled: true, createdAt: earlier },
    { id: newId(), ticker: 'AMZN', kind: 'peBelow', value: 30, enabled: true, createdAt: earlier },
    { id: newId(), ticker: 'GOOGL', kind: 'targetMove', enabled: false, createdAt: earlier },
  ];
}

function initialState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<State>;
      if (Array.isArray(saved.alerts) && saved.watch && typeof saved.dark === 'boolean') return saved as State;
    }
  } catch {
    /* fall through to defaults */
  }
  return {
    dark: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
    watch: { NVDA: true, MU: true, AAPL: true, MSFT: true },
    alerts: seedAlerts(),
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'toggleTheme':
      return { ...state, dark: !state.dark };
    case 'toggleWatch':
      return { ...state, watch: { ...state.watch, [action.ticker]: !state.watch[action.ticker] } };
    case 'toggleAlert':
      return { ...state, alerts: state.alerts.map((a) => (a.id === action.id ? { ...a, enabled: !a.enabled } : a)) };
    case 'removeAlert':
      return { ...state, alerts: state.alerts.filter((a) => a.id !== action.id) };
    case 'setTickerAlerts': {
      const { ticker, kinds, specs } = action;
      const mine = (a: Alert) => a.ticker === ticker && kinds.includes(a.kind);
      const old = state.alerts.filter(mine);
      const next = specs.map((spec): Alert => {
        const same = old.find((a) => a.kind === spec.kind && a.value === spec.value);
        return same ? { ...same, enabled: true } : { id: newId(), ticker, ...spec, enabled: true, createdAt: Date.now() };
      });
      return { ...state, alerts: [...state.alerts.filter((a) => !mine(a)), ...next] };
    }
  }
}

interface Store extends State {
  toggleTheme: () => void;
  toggleWatch: (ticker: string) => void;
  toggleAlert: (id: string) => void;
  removeAlert: (id: string) => void;
  /** Replaces this stock's alerts of the given kinds with specs. */
  setTickerAlerts: (ticker: string, kinds: AlertKind[], specs: AlertSpec[]) => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.dark);
  }, [state.dark]);

  const store = useMemo<Store>(() => ({
    ...state,
    toggleTheme: () => dispatch({ type: 'toggleTheme' }),
    toggleWatch: (ticker) => dispatch({ type: 'toggleWatch', ticker }),
    toggleAlert: (id) => dispatch({ type: 'toggleAlert', id }),
    removeAlert: (id) => dispatch({ type: 'removeAlert', id }),
    setTickerAlerts: (ticker, kinds, specs) => dispatch({ type: 'setTickerAlerts', ticker, kinds, specs }),
  }), [state]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
