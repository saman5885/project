"use client";
import { useState } from "react";
import { Crosshair, ShieldAlert, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { fmt, fmtINR } from "@/lib/market";

export default function Setup() {
  const [asset, setAsset] = useState("RELIANCE.NS");
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [price, setPrice] = useState("2985");
  const [entry, setEntry] = useState("2985");
  const [sl, setSl] = useState("2940");
  const [t1, setT1] = useState("3030");
  const [t2, setT2] = useState("3075");
  const [t3, setT3] = useState("3120");
  const [capital, setCapital] = useState("100000");
  const [riskPct, setRiskPct] = useState("1");
  const [trend, setTrend] = useState("Uptrend");
  const [support, setSupport] = useState("2940");
  const [resistance, setResistance] = useState("3050");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const num = (v: string) => parseFloat(v) || 0;
  const e = num(entry), s = num(sl), p1 = num(t1), p2 = num(t2), p3 = num(t3);

  const riskPerShare = Math.abs(e - s);
  const rewards = [Math.abs(p1 - e), Math.abs(p2 - e), Math.abs(p3 - e)];
  const rrs = rewards.map((r) => (riskPerShare ? r / riskPerShare : 0));
  const maxRiskMoney = num(capital) * (num(riskPct) / 100);
  const qty = riskPerShare ? Math.floor(maxRiskMoney / riskPerShare) : 0;
  const valid = e > 0 && s > 0 && riskPerShare > 0 && rrs[0] > 0;

  const validate = () => {
    if (!valid) { setError("Enter valid entry, stop-loss and targets."); return; }
    if (side === "BUY" && !(s < e && p1 > e)) { setError("For BUY: stop-loss must be below entry and targets above entry."); return; }
    if (side === "SELL" && !(s > e && p1 < e)) { setError("For SELL: stop-loss must be above entry and targets below entry."); return; }
    if (rrs[0] < 1.5) { setError(`Target 1 risk-reward is only 1:${rrs[0].toFixed(2)} — below the 1:1.5 minimum. Improve entry or target before considering this setup.`); return; }
    setError("");
  };

  const riskLevel = !valid ? "—" : rrs[0] >= 2.5 && num(riskPct) <= 1 ? "Low–Medium" : rrs[0] >= 1.5 ? "Medium" : "High";
  const invalidation = side === "BUY"
    ? `A daily close below ${fmt(s)} (or below support ${fmt(num(support))}) invalidates the long idea. If price closes back inside the range, the breakout thesis is dead — exit, do not average down.`
    : `A daily close above ${fmt(s)} (or above resistance ${fmt(num(resistance))}) invalidates the short idea. If price closes back above the breakdown level, exit — do not average down.`;

  const reasoning = [
    `Trend context: ${trend}. ${side === "BUY" ? "Longs are favoured only while price holds above support." : "Shorts are favoured only while price holds below resistance."}`,
    `Entry ${fmt(e)} is ${side === "BUY" ? "near support" : "near resistance"} (${fmt(side === "BUY" ? num(support) : num(resistance))}) — risk is defined by the technical level, not an arbitrary percentage.`,
    `Stop-loss ${fmt(s)} gives risk of ${fmt(riskPerShare)} per share. Target 1 ${fmt(p1)} gives reward of ${fmt(rewards[0])} → RR 1:${rrs[0].toFixed(2)}.`,
    `With ${fmtINR(maxRiskMoney)} risk budget (${riskPct}% of capital), position size = ${qty} shares.`,
    notes ? `Your notes: ${notes}` : "Add your reasoning (trend, candle confirmation, indicator alignment) — a setup without a 'why' is a guess.",
  ];

  return (
    <div className="space-y-6 fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Crosshair className="text-blue-400" /> Trading Setup Analysis</h1>
        <p className="text-sm text-slate-400 mt-1">Enter your idea — get risk-reward, position size, risk assessment and invalidation conditions. <b className="text-white">Education, not a buy/sell signal.</b></p>
      </div>

      <div className="grid lg:grid-cols-5 gap-4 items-start">
        <div className="card p-5 lg:col-span-2 space-y-4">
          <div>
            <p className="label mb-1.5">Asset / Symbol</p>
            <input className="input" value={asset} onChange={(e) => setAsset(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="label mb-1.5">Side</p>
              <div className="flex gap-2">
                <button onClick={() => setSide("BUY")} className={`btn flex-1 ${side === "BUY" ? "btn-primary" : "btn-ghost"}`}>BUY</button>
                <button onClick={() => setSide("SELL")} className={`btn flex-1 ${side === "SELL" ? "btn-primary" : "btn-ghost"}`}>SELL</button>
              </div>
            </div>
            <div>
              <p className="label mb-1.5">Market trend</p>
              <select className="input" value={trend} onChange={(e) => setTrend(e.target.value)}>
                {["Strong Uptrend", "Uptrend", "Sideways / Range", "Downtrend", "Strong Downtrend"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><p className="label mb-1.5">Current price</p><input className="input" type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div><p className="label mb-1.5">Entry price</p><input className="input" type="number" value={entry} onChange={(e) => setEntry(e.target.value)} /></div>
            <div><p className="label mb-1.5">Stop-loss</p><input className="input" type="number" value={sl} onChange={(e) => setSl(e.target.value)} /></div>
            <div><p className="label mb-1.5">Support</p><input className="input" type="number" value={support} onChange={(e) => setSupport(e.target.value)} /></div>
            <div><p className="label mb-1.5">Resistance</p><input className="input" type="number" value={resistance} onChange={(e) => setResistance(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><p className="label mb-1.5">Target 1</p><input className="input" type="number" value={t1} onChange={(e) => setT1(e.target.value)} /></div>
            <div><p className="label mb-1.5">Target 2</p><input className="input" type="number" value={t2} onChange={(e) => setT2(e.target.value)} /></div>
            <div><p className="label mb-1.5">Target 3</p><input className="input" type="number" value={t3} onChange={(e) => setT3(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><p className="label mb-1.5">Capital (₹)</p><input className="input" type="number" value={capital} onChange={(e) => setCapital(e.target.value)} /></div>
            <div><p className="label mb-1.5">Risk % per trade</p><input className="input" type="number" value={riskPct} onChange={(e) => setRiskPct(e.target.value)} /></div>
          </div>
          <div>
            <p className="label mb-1.5">Why this setup? (reasoning)</p>
            <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Bullish engulfing at support, above 20 EMA, RSI rising from 35…" />
          </div>
          <button className="btn btn-primary w-full" onClick={validate}>Analyse Setup</button>
          {error && <p className="text-sm text-red-400 flex gap-2"><AlertTriangle size={16} className="shrink-0" />{error}</p>}
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-white text-lg">{asset} — {side} Setup</h2>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${riskLevel === "High" ? "border-red-500/40 text-red-300" : riskLevel === "Low–Medium" ? "border-emerald-500/40 text-emerald-300" : "border-amber-500/40 text-amber-300"}`}>RISK: {riskLevel}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {[
                { k: "Entry", v: fmt(e), c: "text-white" },
                { k: "Stop-loss", v: fmt(s), c: "text-red-400" },
                { k: "Risk / share", v: fmt(riskPerShare), c: "text-red-300" },
                { k: "Position size", v: `${qty} shares`, c: "text-blue-300" },
              ].map((x) => (
                <div key={x.k} className="rounded-xl border border-[#1b2a44] bg-[#0d1830] p-3"><p className="label">{x.k}</p><p className={`font-bold mt-1 tabular ${x.c}`}>{x.v}</p></div>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              {[["Target 1", p1, rrs[0]], ["Target 2", p2, rrs[1]], ["Target 3", p3, rrs[2]]].map(([k, p, rr]) => (
                <div key={k as string} className="flex items-center justify-between rounded-lg border border-[#1b2a44] bg-[#0d1830] px-3 py-2.5 text-sm">
                  <span className="text-slate-300">{k}</span>
                  <span className="font-semibold tabular text-emerald-400">{fmt(p as number)}</span>
                  <span className={`font-bold tabular ${(rr as number) >= 1.5 ? "text-emerald-300" : "text-red-300"}`}>RR 1:{(rr as number).toFixed(2)}</span>
                  {(rr as number) >= 1.5 ? <CheckCircle2 size={16} className="text-emerald-400" /> : <AlertTriangle size={16} className="text-red-400" />}
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-white flex items-center gap-2"><TrendingUp size={17} className="text-blue-400" /> Technical Reasoning — WHY</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300 leading-relaxed">
              {reasoning.map((r, i) => <li key={i} className="flex gap-2"><span className="text-blue-400">•</span>{r}</li>)}
            </ul>
          </div>

          <div className="card p-5 border-red-500/30">
            <h3 className="font-semibold text-red-300 flex items-center gap-2"><ShieldAlert size={17} /> Invalidation Conditions</h3>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{invalidation}</p>
            <p className="text-sm text-slate-400 mt-2">If the invalidation triggers, the idea is wrong — exit fully. Never move a stop-loss against you. Losses are part of trading; uncontrolled losses are not.</p>
          </div>

          <p className="text-xs text-slate-500">This tool evaluates setups YOU design. It is an educational aid, not a recommendation. Always verify levels on your own charts and manage risk first.</p>
        </div>
      </div>
    </div>
  );
}
