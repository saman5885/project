# AI Trading Guide — Personal Trading Mentor

A premium, dark-theme, AI-powered personal trading mentor & learning platform for Indian markets (NSE/BSE), with Hindi + English explanations.

## Features

- **Home** — hero, live/delayed/simulated index cards, feature cards, personalised welcome.
- **Market Dashboard** — NIFTY 50, BANK NIFTY, SENSEX, India VIX, TradingView-style candlestick chart (lightweight-charts), trend/SR/RSI summary, editable watchlist, top gainers/losers, news & economic calendar (labelled honestly).
- **AI Mentor** — knowledge-engine chat explaining RSI, MACD, EMA, SMA, VWAP, Bollinger Bands, candlestick patterns, support/resistance, risk management, psychology — always explaining **WHY**, never blind BUY/SELL signals. Chart analysis + journal review actions.
- **Learning Academy** — 10 levels, 22 lessons, Hindi summaries, practical examples, exercises, quizzes, progress tracking (localStorage).
- **Setup Analysis** — enter entry / stop-loss / targets → RR for T1–T3, position size, risk assessment, technical reasoning, invalidation conditions. Rejects RR < 1:1.5.
- **Trading Journal** — full CRUD, auto P&L, win rate, avg win/loss, RR, max drawdown, best/worst trades.
- **Risk Calculators** — position size, stop-loss, risk %, risk-to-reward, SIP compound growth, brokerage & charges.
- **Trading Categories** — stocks, intraday, swing, options, futures, forex, crypto, long-term investing with risk levels, strategies, examples & rules.
- **Profile & Goals** — personal dashboard, custom risk preferences, saved strategies, learning progress, performance summary.
- **Auth** — register/login (SHA-256 hashed, localStorage — demo-grade; see note below).

## Market data

`/api/market` proxies Yahoo Finance chart data server-side (no key required). Indian equities data is typically **delayed (~15 min)** and is labelled `DELAYED`. If the upstream is unreachable, the app falls back to deterministic **SIMULATED** candles, clearly labelled `SIMULATED`. No fake "live" data is ever presented.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build   # production build
npm start
```

## Honest limitations

- Auth & persistence are client-side (localStorage) so the app works standalone. For production, swap in a backend (e.g. Next.js API routes + PostgreSQL + JWT) — the UI is ready for that change.
- News & economic calendar ship as labelled seed/template data; wire a licensed news API for real headlines.
- The AI mentor is a curated knowledge engine (no LLM key required). It can be extended with an LLM provider later.
- This platform is educational only — not SEBI-registered investment advice. No profit guarantees, ever.
