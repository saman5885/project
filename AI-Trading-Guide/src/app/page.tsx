"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bot, GraduationCap, NotebookPen, Calculator, TrendingUp, ShieldCheck, Languages, ArrowRight } from "lucide-react";
import { INDICES } from "@/lib/data";
import { fetchMarketData, fmt, pct } from "@/lib/market";
import { useStore } from "@/lib/store";
import type { Quote } from "@/lib/types";

export default function Home() {
  const { state, hydrated } = useStore();
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    (async () => {
      const res: Quote[] = [];
      for (const idx of INDICES) {
        const { candles, source } = await fetchMarketData(idx.symbol);
        const last = candles.at(-1)!;
        const prev = candles.at(-2)?.close ?? last.close;
        const change = last.close - prev;
        res.push({ symbol: idx.symbol, name: idx.name, price: last.close, prevClose: prev, change, changePct: (change / prev) * 100, source, updatedAt: new Date().toISOString() });
      }
      setQuotes(res);
    })();
  }, []);

  const completed = Object.values(state.progress).filter(Boolean).length;

  return (
    <div className="space-y-6 fade-up">
      <section className="card relative overflow-hidden p-6 sm:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(600px_200px_at_20%_0%,rgba(79,143,247,.18),transparent),radial-gradient(500px_200px_at_90%_100%,rgba(22,199,132,.12),transparent)] pointer-events-none" />
        <p className="label mb-3">Your Personal AI Trading Mentor • हिंदी + English</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight text-white max-w-3xl">
          Learn trading the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">right way</span> — with discipline, risk control &amp; real analysis.
        </h1>
        <p className="mt-4 text-slate-300 max-w-2xl leading-relaxed">
          A complete mentor platform: live market dashboard, AI mentor explaining <b className="text-white">WHY</b> (never blind BUY/SELL),
          10-level academy, trading journal with analytics, setup analysis and risk calculators.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/mentor" className="btn btn-primary flex items-center gap-2"><Bot size={17} /> Ask the AI Mentor</Link>
          <Link href="/academy" className="btn btn-ghost flex items-center gap-2"><GraduationCap size={17} /> Start Learning</Link>
          <Link href="/dashboard" className="btn btn-ghost flex items-center gap-2"><TrendingUp size={17} /> Open Dashboard</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl">
          {[
            { k: "Academy levels", v: "10" },
            { k: "Lessons", v: "22+" },
            { k: "Trading categories", v: "8" },
            { k: "Risk calculators", v: "5" },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border border-[#1b2a44] bg-[#0d1830]/70 p-3">
              <p className="text-xl font-bold text-white">{s.v}</p>
              <p className="text-xs text-slate-400">{s.k}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quotes.map((q) => (
          <div key={q.symbol} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-400 tracking-wide">{q.name}</p>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${q.source === "simulated" ? "border-amber-500/40 text-amber-300" : "border-emerald-500/40 text-emerald-300"}`}>
                {q.source === "simulated" ? "● SIMULATED" : "● DELAYED"}
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-white tabular">{fmt(q.price)}</p>
            <p className={`text-sm tabular font-semibold ${q.changePct >= 0 ? "text-emerald-400" : "text-red-400"}`}>{pct(q.changePct)} <span className="text-xs font-normal">({q.change >= 0 ? "+" : ""}{fmt(q.change)})</span></p>
          </div>
        ))}
      </section>

      {hydrated && state.session && (
        <section className="card p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white">Welcome back, {state.user?.name} 👋</p>
            <p className="text-sm text-slate-400">You have completed <b className="text-emerald-400">{completed} lessons</b> and logged <b className="text-white">{state.trades.length} trades</b> in your journal.</p>
          </div>
          <Link href="/journal" className="btn btn-ghost flex items-center gap-2">Review performance <ArrowRight size={16} /></Link>
        </section>
      )}

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { icon: Bot, title: "AI Trading Mentor", desc: "Explain concepts in simple Hindi, analyse charts, evaluate setups and review your journal — with reasons, not signals.", href: "/mentor" },
          { icon: GraduationCap, title: "10-Level Academy", desc: "Fundamentals → candlesticks → technicals → price action → risk → psychology → backtesting → professional execution.", href: "/academy" },
          { icon: NotebookPen, title: "Trading Journal", desc: "Record every trade, track win rate, average R, drawdown and best/worst trades automatically.", href: "/journal" },
          { icon: Calculator, title: "Risk Calculators", desc: "Position size, stop-loss, risk %, risk-to-reward, compound growth and brokerage — all in one place.", href: "/calculator" },
          { icon: TrendingUp, title: "Market Dashboard", desc: "NIFTY, BANK NIFTY, SENSEX, watchlist, movers, volume, news and economic calendar — labelled live/delayed/simulated.", href: "/dashboard" },
          { icon: ShieldCheck, title: "Capital Preservation First", desc: "Every page enforces risk rules: 1–2% risk, hard stop-losses, no leverage abuse, no profit guarantees.", href: "/categories" },
        ].map((f) => (
          <Link key={f.title} href={f.href} className="card p-5 hover:border-blue-500/50 transition-colors group">
            <f.icon className="text-blue-400 mb-3" size={24} />
            <h3 className="font-semibold text-white group-hover:text-blue-300">{f.title}</h3>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">{f.desc}</p>
          </Link>
        ))}
      </section>

      <section className="card p-5 flex items-start gap-3">
        <Languages className="text-emerald-400 shrink-0 mt-0.5" size={20} />
        <p className="text-sm text-slate-300 leading-relaxed">
          <b className="text-white">Hindi + English:</b> Every lesson, indicator and mentor answer includes a simple Hindi explanation alongside standard English trading terminology.
          <span className="text-amber-300"> Market data is marked honestly — DELAYED or SIMULATED — never presented as live if it isn&apos;t.</span>
        </p>
      </section>
    </div>
  );
}
