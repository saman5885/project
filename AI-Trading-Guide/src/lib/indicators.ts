import type { Candle } from "./types";

export function sma(values: number[], period: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) { out.push(values[i]); continue; }
    const slice = values.slice(i - period + 1, i + 1);
    out.push(slice.reduce((a, b) => a + b, 0) / period);
  }
  return out;
}

export function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  let prev = values[0] ?? 0;
  for (let i = 0; i < values.length; i++) {
    prev = i === 0 ? values[i] : values[i] * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

export function rsi(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50;
  let gains = 0, losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) gains += d; else losses -= d;
  }
  if (losses === 0) return 100;
  const rs = (gains / period) / (losses / period);
  return 100 - 100 / (1 + rs);
}

export function macd(closes: number[]) {
  const e12 = ema(closes, 12);
  const e26 = ema(closes, 26);
  const line = e12.map((v, i) => v - e26[i]);
  const signal = ema(line, 9);
  const hist = line.map((v, i) => v - signal[i]);
  const last = (arr: number[]) => arr[arr.length - 1] ?? 0;
  return { line: last(line), signal: last(signal), histogram: last(hist) };
}

export function bollinger(closes: number[], period = 20, mult = 2) {
  const slice = closes.slice(-period);
  if (slice.length < period) return { mid: closes[closes.length - 1], upper: 0, lower: 0, widthPct: 0 };
  const mid = slice.reduce((a, b) => a + b, 0) / period;
  const sd = Math.sqrt(slice.map((v) => (v - mid) ** 2).reduce((a, b) => a + b, 0) / period);
  return { mid, upper: mid + mult * sd, lower: mid - mult * sd, widthPct: ((4 * sd) / mid) * 100 };
}

export function vwap(candles: Candle[]): number {
  let pv = 0, vol = 0;
  for (const c of candles) {
    const tp = (c.high + c.low + c.close) / 3;
    pv += tp * c.volume;
    vol += c.volume;
  }
  return vol ? pv / vol : 0;
}

export function detectTrend(candles: Candle[]) {
  const closes = candles.map((c) => c.close);
  const e20 = ema(closes, 20).at(-1)!;
  const e50 = ema(closes, 50).at(-1)!;
  const last = closes.at(-1)!;
  const first = closes[0];
  const changePct = ((last - first) / first) * 100;
  if (last > e20 && e20 > e50 && changePct > 1) return { trend: "Strong Uptrend", direction: "up" as const, score: 80 };
  if (last > e20 && changePct > 0) return { trend: "Uptrend", direction: "up" as const, score: 60 };
  if (last < e20 && e20 < e50 && changePct < -1) return { trend: "Strong Downtrend", direction: "down" as const, score: 80 };
  if (last < e20 && changePct < 0) return { trend: "Downtrend", direction: "down" as const, score: 60 };
  return { trend: "Sideways / Range-bound", direction: "flat" as const, score: 30 };
}

export function findSupportResistance(candles: Candle[], lookback = 20) {
  const recent = candles.slice(-lookback);
  const lows = [...recent].sort((a, b) => a.low - b.low);
  const highs = [...recent].sort((a, b) => b.high - a.high);
  const support = lows[0]?.low ?? candles.at(-1)!.low;
  const resistance = highs[0]?.high ?? candles.at(-1)!.high;
  return { support, resistance };
}

export function analyzeCandles(candles: Candle[]) {
  const closes = candles.map((c) => c.close);
  const trend = detectTrend(candles);
  const sr = findSupportResistance(candles);
  const r = rsi(closes);
  const m = macd(closes);
  const bb = bollinger(closes);
  const last = candles.at(-1)!;
  const signals: string[] = [];
  if (r > 70) signals.push(`RSI is ${r.toFixed(1)} — overbought zone. Momentum is stretched; a pause or pullback is likely before further gains.`);
  else if (r < 30) signals.push(`RSI is ${r.toFixed(1)} — oversold zone. Selling pressure is stretched; watch for a bounce, but confirm with a bullish candle.`);
  else signals.push(`RSI is ${r.toFixed(1)} — neutral zone. No extreme buying or selling pressure right now.`);
  if (m.histogram > 0 && m.line > m.signal) signals.push("MACD histogram is positive and MACD is above signal line — short-term momentum favours buyers.");
  else signals.push("MACD is below its signal line — short-term momentum favours sellers. Avoid chasing longs here.");
  if (last.close > bb.upper) signals.push("Price is above the upper Bollinger Band — extended from average; mean reversion risk is elevated.");
  else if (last.close < bb.lower) signals.push("Price is below the lower Bollinger Band — deeply stretched down; look for a bounce only with confirmation.");
  return { trend, sr, rsi: r, macd: m, bb, last, signals, closes };
}
