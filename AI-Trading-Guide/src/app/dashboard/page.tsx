"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bot, Plus, Trash2, RefreshCw, Newspaper, CalendarClock, BarChart3, AlertTriangle } from "lucide-react";
import { CALENDAR_SEED, DEFAULT_WATCHLIST, INDICES, NEWS_SEED } from "@/lib/data";
import { fetchMarketData, fmt, pct } from "@/lib/market";
import { useStore } from "@/lib/store";
import { analyzeCandles } from "@/lib/indicators";
import CandleChart from "@/components/CandleChart";
import type { Candle, Quote } from "@/lib/types";

export default function Dashboard() {
  const { state, update, hydrated } = useStore();
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [candles, setCandles] = useState<Candle[]>([]);
  const [selected, setSelected] = useState("RELIANCE.NS");
  const [source, setSource] = useState<Quote["source"]>("simulated");
  const [loading, setLoading] = useState(true);
  const [newSymbol, setNewSymbol] = useState("");
  const [newName, setNewName] = useState("");

  const loadAll = async () => {
    setLoading(true);
    const syms = [...INDICES.map((i) => i.symbol), ...state.watchlist.map((w) => w.symbol)];
    const entries = await Promise.all(syms.map(async (s) => {
      const { candles: c, source: src } = await fetchMarketData(s);
      const last = c.at(-1)!; const prev = c.at(-2)?.close ?? last.close;
      const change = last.close - prev;
      const name = INDICES.find((i) => i.symbol === s)?.name ?? state.watchlist.find((w) => w.symbol === s)?.name ?? s;
      return [s, { symbol: s, name, price: last.close, prevClose: prev, change, changePct: (change / prev) * 100, source: src, updatedAt: new Date().toISOString() }] as const;
    }));
    setQuotes(Object.fromEntries(entries));
    const sel = await fetchMarketData(selected);
    setCandles(sel.candles); setSource(sel.source);
    setLoading(false);
  };

  useEffect(() => { loadAll(); /* eslint-disable-next-line */ }, [selected, state.watchlist.length]);

  const analysis = useMemo(() => (candles.length > 20 ? analyzeCandles(candles) : null), [candles]);
  const sorted = useMemo(() => Object.values(quotes).sort((a, b) => b.changePct - a.changePct), [quotes]);
  const gainers = sorted.slice(0, 4);
  const losers = [...sorted].reverse().slice(0, 4);

  const addWatch = () => {
    if (!newSymbol.trim() || !newName.trim()) return;
    update({ watchlist: [...state.watchlist, { symbol: newSymbol.trim().toUpperCase(), name: newName.trim(), category: "Custom" }] });
    setNewSymbol(""); setNewName("");
  };

  return (
    <div className="space-y-6 fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Market Dashboard</h1>
          <p className="text-sm text-slate-400">NSE / BSE indices, watchlist, movers &amp; calendar. Data labelled honestly.</p>
        </div>
        <button className="btn btn-ghost flex items-center gap-2" onClick={loadAll}><RefreshCw size={15} /> Refresh</button>
      </div>

      <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/5 text-amber-200">
        <AlertTriangle size={14} className="shrink-0" />
        <span>Source for chart: <b>{source.toUpperCase()}</b>. Yahoo Finance data for Indian equities is typically delayed (~15 min). “Simulated” data is generated for education only — never trade on it.</span>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {INDICES.map((idx) => {
          const q = quotes[idx.symbol];
          return (
            <div key={idx.symbol} className="card p-4 cursor-pointer hover:border-blue-500/50" onClick={() => setSelected(idx.symbol)}>
              <div className="flex justify-between items-center">
                <p className="text-xs font-semibold text-slate-400">{idx.name}</p>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${q?.source === "simulated" ? "border-amber-500/40 text-amber-300" : "border-emerald-500/40 text-emerald-300"}`}>{q?.source === "simulated" ? "● SIMULATED" : "● DELAYED"}</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-white tabular">{q ? fmt(q.price) : "—"}</p>
              <p className={`text-sm font-semibold tabular ${q && q.changePct >= 0 ? "text-emerald-400" : "text-red-400"}`}>{q ? pct(q.changePct) : ""} <span className="text-xs font-normal text-slate-400">({idx.exchange})</span></p>
            </div>
          );
        })}
      </section>

      <section className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-semibold text-white">{quotes[selected]?.name ?? selected}</h2>
              <p className="text-xs text-slate-400">{selected} • Daily candles • {source.toUpperCase()} data</p>
            </div>
            <div className="flex gap-2">
              <select className="input !w-auto" value={selected} onChange={(e) => setSelected(e.target.value)}>
                {[...INDICES, ...state.watchlist].map((s) => (
                  <option key={s.symbol} value={s.symbol}>{s.name}</option>
                ))}
              </select>
              <Link href="/mentor" className="btn btn-primary flex items-center gap-2 text-sm"><Bot size={15} /> Analyse with AI</Link>
            </div>
          </div>
          {loading ? <div className="h-[420px] flex items-center justify-center text-slate-400">Loading chart…</div> : <CandleChart candles={candles} />}
          {analysis && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-3"><p className="label">Trend</p><p className="font-semibold text-white mt-1">{analysis.trend.trend}</p></div>
              <div className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-3"><p className="label">Support</p><p className="font-semibold text-emerald-400 mt-1 tabular">{fmt(analysis.sr.support)}</p></div>
              <div className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-3"><p className="label">Resistance</p><p className="font-semibold text-red-400 mt-1 tabular">{fmt(analysis.sr.resistance)}</p></div>
              <div className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-3"><p className="label">RSI (14)</p><p className={`font-semibold mt-1 tabular ${analysis.rsi > 70 ? "text-red-400" : analysis.rsi < 30 ? "text-emerald-400" : "text-white"}`}>{analysis.rsi.toFixed(1)}</p></div>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-white flex items-center gap-2"><BarChart3 size={17} className="text-blue-400" /> My Watchlist</h3>
          <div className="mt-4 space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {state.watchlist.map((w) => {
              const q = quotes[w.symbol];
              return (
                <div key={w.symbol} className="flex items-center justify-between rounded-lg border border-[#1b2a44] bg-[#0d1830] px-3 py-2.5">
                  <button className="text-left" onClick={() => setSelected(w.symbol)}>
                    <p className="text-sm font-semibold text-white">{w.name}</p>
                    <p className="text-xs text-slate-400">{w.symbol}</p>
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular text-white">{q ? fmt(q.price) : "—"}</p>
                      <p className={`text-xs tabular ${q && q.changePct >= 0 ? "text-emerald-400" : "text-red-400"}`}>{q ? pct(q.changePct) : ""}</p>
                    </div>
                    <button className="text-slate-500 hover:text-red-400" onClick={() => update({ watchlist: state.watchlist.filter((x) => x.symbol !== w.symbol) })}><Trash2 size={15} /></button>
                  </div>
                </div>
              );
            })}
            {hydrated && state.watchlist.length === 0 && <p className="text-sm text-slate-400">Watchlist is empty. Add your first stock below.</p>}
          </div>
          <div className="mt-4 space-y-2">
            <input className="input" placeholder="Symbol e.g. INFY.NS" value={newSymbol} onChange={(e) => setNewSymbol(e.target.value)} />
            <input className="input" placeholder="Name e.g. Infosys" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <button className="btn btn-primary w-full flex items-center justify-center gap-2" onClick={addWatch}><Plus size={16} /> Add to Watchlist</button>
            <p className="text-[11px] text-slate-500">Tip: Yahoo symbols end in .NS (NSE) or .BO (BSE). e.g. TATAMOTORS.NS, SBIN.NS.</p>
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-emerald-400">📈 Top Gainers (watchlist + indices)</h3>
          <div className="mt-3 space-y-2">
            {gainers.map((q) => (
              <div key={q.symbol} className="flex justify-between text-sm border-b border-[#13233c] pb-2">
                <span className="text-slate-200">{q.name}</span><span className="tabular font-semibold text-emerald-400">{pct(q.changePct)}</span>
              </div>
            ))}
            {!gainers.length && <p className="text-sm text-slate-400">Loading…</p>}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-red-400">📉 Top Losers</h3>
          <div className="mt-3 space-y-2">
            {losers.map((q) => (
              <div key={q.symbol} className="flex justify-between text-sm border-b border-[#13233c] pb-2">
                <span className="text-slate-200">{q.name}</span><span className="tabular font-semibold text-red-400">{pct(q.changePct)}</span>
              </div>
            ))}
            {!losers.length && <p className="text-sm text-slate-400">Loading…</p>}
          </div>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold text-white flex items-center gap-2"><Newspaper size={17} className="text-blue-400" /> Market News <span className="text-[10px] px-2 py-0.5 rounded-full border border-amber-500/40 text-amber-300">SEED / SIMULATED</span></h3>
          <div className="mt-4 space-y-3">
            {NEWS_SEED.map((n, i) => (
              <div key={i} className="flex gap-3 border-b border-[#13233c] pb-3 last:border-0">
                <span className="text-[10px] font-bold px-2 py-1 rounded bg-blue-600/15 text-blue-300 h-fit">{n.tag}</span>
                <div><p className="text-sm text-slate-100 leading-snug">{n.title}</p><p className="text-xs text-slate-500 mt-1">{n.source} • {n.time}</p></div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">Headlines above are educational placeholders. Connect a licensed news API (e.g. NewsAPI) in production for real headlines.</p>
        </div>
        <div className="card p-5">
          <h3 className="font-semibold text-white flex items-center gap-2"><CalendarClock size={17} className="text-amber-400" /> Economic Calendar <span className="text-[10px] px-2 py-0.5 rounded-full border border-amber-500/40 text-amber-300">TEMPLATE</span></h3>
          <div className="mt-4 space-y-2">
            {CALENDAR_SEED.map((e, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-[#1b2a44] bg-[#0d1830] px-3 py-2.5 text-sm">
                <span className="font-semibold text-white w-10">{e.date}</span>
                <span className="flex-1 text-slate-200">{e.event}</span>
                <span className="text-xs text-slate-400 mr-2">{e.country}</span>
                <span className={`text-[10px] font-bold px-2 py-1 rounded ${e.impact === "High" ? "bg-red-500/15 text-red-300" : "bg-amber-500/15 text-amber-300"}`}>{e.impact}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">Verify dates at rbi.org.in and investing.com before trading around events. High-impact days = higher volatility.</p>
        </div>
      </section>
    </div>
  );
}
