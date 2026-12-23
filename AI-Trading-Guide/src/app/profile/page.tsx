"use client";
import { useState } from "react";
import Link from "next/link";
import { User, Target, Plus, Trash2, Save, LogIn, Trophy } from "lucide-react";
import { useStore } from "@/lib/store";
import { fmtINR } from "@/lib/market";
import type { Strategy } from "@/lib/types";

const MARKETS = ["Stocks", "Intraday", "Swing", "Options", "Futures", "Forex", "Crypto", "Long-Term Investing"];

export default function Profile() {
  const { state, update, hydrated } = useStore();
  const [form, setForm] = useState({
    name: state.user?.name ?? "", capital: state.user?.capital ?? 50000,
    riskPerTrade: state.user?.riskPerTrade ?? 1, experience: state.user?.experience ?? "Beginner",
    goal: state.user?.goal ?? "", preferredMarkets: state.user?.preferredMarkets ?? [],
  });
  const [goalInput, setGoalInput] = useState("");
  const [strat, setStrat] = useState({ name: "", market: "Stocks", description: "", entryRule: "", exitRule: "", stopLossRule: "", riskLevel: "Medium" as Strategy["riskLevel"] });
  const [saved, setSaved] = useState(false);

  if (hydrated && !state.session) {
    return (
      <div className="card p-10 text-center fade-up">
        <LogIn className="mx-auto text-blue-400" size={36} />
        <h1 className="text-xl font-bold text-white mt-3">Login to personalise your dashboard</h1>
        <p className="text-sm text-slate-400 mt-1">Your goals, risk preferences and saved strategies live here.</p>
        <Link href="/login" className="btn btn-primary inline-flex mt-5">Login / Register</Link>
      </div>
    );
  }

  const toggleMarket = (m: string) =>
    setForm({ ...form, preferredMarkets: form.preferredMarkets.includes(m) ? form.preferredMarkets.filter((x) => x !== m) : [...form.preferredMarkets, m] });

  return (
    <div className="space-y-6 fade-up">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2"><User className="text-blue-400" /> My Profile, Goals &amp; Strategies</h1>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-white">Personal Details</h2>
          <div><p className="label mb-1.5">Display name</p><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><p className="label mb-1.5">Trading capital (₹)</p><input type="number" className="input" value={form.capital} onChange={(e) => setForm({ ...form, capital: parseFloat(e.target.value) || 0 })} /></div>
            <div><p className="label mb-1.5">Risk per trade (%)</p><input type="number" className="input" value={form.riskPerTrade} onChange={(e) => setForm({ ...form, riskPerTrade: parseFloat(e.target.value) || 0 })} /></div>
          </div>
          <div><p className="label mb-1.5">Experience level</p>
            <select className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })}>
              {["Beginner", "Intermediate", "Advanced"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <div><p className="label mb-1.5">Trading goal</p><input className="input" placeholder="e.g. Build a ₹10L portfolio in 3 years with 1% risk" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} /></div>
          <div>
            <p className="label mb-2">Preferred markets</p>
            <div className="flex flex-wrap gap-2">
              {MARKETS.map((m) => (
                <button key={m} onClick={() => toggleMarket(m)} className={`chip px-3 py-1.5 text-xs ${form.preferredMarkets.includes(m) ? "border-blue-500 text-blue-300" : "text-slate-300"}`}>{m}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary flex items-center gap-2" onClick={() => {
            update({ user: { ...form, email: state.user?.email ?? "" } }); setSaved(true);
            setTimeout(() => setSaved(false), 2500);
          }}><Save size={15} /> {saved ? "Saved ✓" : "Save Profile"}</button>
          <p className="text-xs text-slate-500">Recommended risk for beginners: 1–2%. Your risk preference is used in setup analysis guidance.</p>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold text-white flex items-center gap-2"><Target size={17} className="text-emerald-400" /> Trading Goals</h2>
            <div className="flex gap-2 mt-3">
              <input className="input flex-1" placeholder="Add a goal…" value={goalInput} onChange={(e) => setGoalInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && goalInput.trim()) { update({ goals: [...state.goals, goalInput.trim()] }); setGoalInput(""); } }} />
              <button className="btn btn-primary flex items-center gap-1" onClick={() => { if (goalInput.trim()) { update({ goals: [...state.goals, goalInput.trim()] }); setGoalInput(""); } }}><Plus size={15} /></button>
            </div>
            <ul className="mt-3 space-y-2">
              {state.goals.map((g, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg border border-[#1b2a44] bg-[#0d1830] px-3 py-2 text-sm">
                  <span className="text-slate-200">🎯 {g}</span>
                  <button className="text-slate-500 hover:text-red-400" onClick={() => update({ goals: state.goals.filter((_, j) => j !== i) })}><Trash2 size={14} /></button>
                </li>
              ))}
              {!state.goals.length && <li className="text-sm text-slate-400">No goals yet — e.g. “Complete Academy Levels 1–3”, “Trade with 1% risk for 30 days”.</li>}
            </ul>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-white flex items-center gap-2"><Trophy size={17} className="text-amber-400" /> Saved Strategies</h2>
            <div className="mt-3 space-y-2">
              {state.strategies.map((s) => (
                <div key={s.id} className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-3 text-sm">
                  <div className="flex justify-between gap-3"><p className="font-semibold text-white">{s.name}</p><button className="text-slate-500 hover:text-red-400" onClick={() => update({ strategies: state.strategies.filter((x) => x.id !== s.id) })}><Trash2 size={14} /></button></div>
                  <p className="text-xs text-slate-400 mt-1">{s.market} • Risk: {s.riskLevel}</p>
                  <p className="text-slate-300 mt-2">{s.description}</p>
                  <p className="text-slate-300"><b>Entry:</b> {s.entryRule}</p>
                  <p className="text-slate-300"><b>Exit:</b> {s.exitRule}</p>
                  <p className="text-slate-300"><b>Stop-loss:</b> {s.stopLossRule}</p>
                </div>
              ))}
              {!state.strategies.length && <p className="text-sm text-slate-400">No strategies saved yet.</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <input className="input" placeholder="Strategy name" value={strat.name} onChange={(e) => setStrat({ ...strat, name: e.target.value })} />
              <select className="input" value={strat.market} onChange={(e) => setStrat({ ...strat, market: e.target.value })}>{MARKETS.map((m) => <option key={m}>{m}</option>)}</select>
              <input className="input sm:col-span-2" placeholder="Description" value={strat.description} onChange={(e) => setStrat({ ...strat, description: e.target.value })} />
              <input className="input" placeholder="Entry rule" value={strat.entryRule} onChange={(e) => setStrat({ ...strat, entryRule: e.target.value })} />
              <input className="input" placeholder="Exit rule" value={strat.exitRule} onChange={(e) => setStrat({ ...strat, exitRule: e.target.value })} />
              <input className="input sm:col-span-2" placeholder="Stop-loss rule" value={strat.stopLossRule} onChange={(e) => setStrat({ ...strat, stopLossRule: e.target.value })} />
            </div>
            <button className="btn btn-primary mt-3" onClick={() => {
              if (!strat.name) return;
              update({ strategies: [...state.strategies, { ...strat, id: Math.random().toString(36).slice(2), createdAt: new Date().toISOString() }] });
              setStrat({ name: "", market: "Stocks", description: "", entryRule: "", exitRule: "", stopLossRule: "", riskLevel: "Medium" });
            }}>Save Strategy</button>
          </div>
        </div>
      </div>

      <div className="card p-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-300">Capital: <b className="text-white">{fmtINR(state.user?.capital ?? 0)}</b> • Risk per trade: <b className="text-white">{state.user?.riskPerTrade ?? 1}%</b> • Lessons completed: <b className="text-white">{Object.values(state.progress).filter(Boolean).length}</b> • Trades logged: <b className="text-white">{state.trades.length}</b></p>
        <Link href="/journal" className="btn btn-ghost text-sm">View Performance Report →</Link>
      </div>
    </div>
  );
}
