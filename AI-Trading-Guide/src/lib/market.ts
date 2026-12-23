import type { Candle, Quote } from "./types";

/** Deterministic pseudo-random generator so simulated data is stable per symbol. */
function seededRand(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export const BASE_PRICES: Record<string, number> = {
  "^NSEI": 24815, "^NSEBANK": 51240, "^BSESN": 81230, "^VIX": 13.4,
  "RELIANCE.NS": 2985, "TCS.NS": 4120, "HDFCBANK.NS": 1685, "INFY.NS": 1875,
  "TATAMOTORS.NS": 1012, "SBIN.NS": 812, "BTC-USD": 68400, "ETH-USD": 3520,
  "USDINR=X": 83.62, "AAPL": 232.5, "TSLA": 248.3,
};

export function generateCandles(symbol: string, days = 90): Candle[] {
  const rand = seededRand(symbol);
  let price = BASE_PRICES[symbol] ?? 1000;
  const drift = (rand() - 0.42) * 0.0012;
  const vol = symbol === "^VIX" ? 0.03 : symbol.includes("BTC") ? 0.022 : 0.011;
  const out: Candle[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const open = price;
    const change = (rand() - 0.5) * 2 * vol + drift;
    const close = open * (1 + change);
    const high = Math.max(open, close) * (1 + rand() * vol * 0.6);
    const low = Math.min(open, close) * (1 - rand() * vol * 0.6);
    const volume = Math.round(500000 + rand() * 4500000);
    out.push({ time: d.toISOString().slice(0, 10), open: +open.toFixed(2), high: +high.toFixed(2), low: +low.toFixed(2), close: +close.toFixed(2), volume });
    price = close;
  }
  return out;
}

export function quoteFromCandles(symbol: string, name: string, candles: Candle[]): Quote {
  const last = candles.at(-1)!;
  const prev = candles.at(-2)!.close;
  const change = last.close - prev;
  return {
    symbol, name, price: last.close, prevClose: prev, change, changePct: (change / prev) * 100,
    source: "simulated", updatedAt: new Date().toISOString(),
  };
}

export async function fetchMarketData(symbol: string): Promise<{ candles: Candle[]; source: Quote["source"] }> {
  try {
    const res = await fetch(`/api/market?symbol=${encodeURIComponent(symbol)}`, { cache: "no-store" });
    if (!res.ok) throw new Error("api error");
    const data = await res.json();
    if (data?.candles?.length > 10) return { candles: data.candles as Candle[], source: data.source ?? "delayed" };
    throw new Error("no data");
  } catch {
    return { candles: generateCandles(symbol), source: "simulated" };
  }
}

export function fmt(n: number, d = 2): string {
  return n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
}
export function fmtINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
export function pct(n: number): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}
