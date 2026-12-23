"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { NotebookPen, Plus, Trash2, Pencil, X, Save, Bot, TrendingUp } from "lucide-react";
import { fmt, fmtINR } from "@/lib/market";
import { useStore } from "@/lib/store";
import type { Trade } from "@/lib/types";

const emptyForm: Omit<Trade, "id"> & { id?: string } = {
  date: new Date().toISOString().slice(0, 10), asset: "", side: "BUY", entry: 0, exit: 0, stopLoss: 0,
  positionSize: 0, strategy: "", reason: "", mistakes: "", lessons: "",
};

function computePnl(t: Trade): number | null {
  if (!t.exit || !t.positionSize) return null;
  const diff = t.side === "BUY" ? t.exit - t.entry : t.entry - t.exit;
  return diff * t.positionSize;
}

export default function Journal() {
  const { state, update, hydrated } = useStore();
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const trades = useMemo(
    () => state.trades.map((t) => ({ ...t, pnl: computePnl(t) ?? undefined })).sort((a, b) => b.date.localeCompare(a.date)),
    [state.trades]
  );
  const closed = trades.filter((t) => t.pnl !== undefined);
  const wins = closed.filter((t) => (t.pnl ?? 0) > 0);
  const losses = closed.filter((t) => (t.pnl ?? 0) <= 0);
  const winRate = closed.length ? (wins.length / closed.length) * 100 : 0;
  const totalPnl = closed.reduce((s, t) => s + (t.pnl ?? 0), 0);
  const avgWin = wins.length ? wins.reduce((s, t) => s + (t.pnl ?? 0), 0) / wins.length : 0;
  const avgLoss = losses.length ? losses.reduce((s, t) => s + (t.pnl ?? 0), 0) / losses.length : 0;
  const rr = avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : 0;
  const best = [...closed].sort((a, b) => (b.pnl ?? 0) - (a.pnl ?? 0))[0];
  const worst = [...closed].sort((a, b) => (a.pnl ?? 0) - (b.pnl ?? 0))[0];
  const maxDD = useMemo(() => {
    let peak = 0, dd = 0, cum = 0;
    [...closed].reverse().forEach((t) => { cum += t.pnl ?? 0; peak = Math.max(peak, cum); dd = Math.min(dd, cum - peak); });
    return Math.abs(dd);
  }, [closed]);

  const save = () => {
    if (!form.asset || !form.entry) return;
    const trade: Trade = { ...form, id: form.id ?? Math.random().toString(36).slice(2), pnl: computePnl({ ...form, id: "x" }) ?? undefined };
    const next = editing ? state.trades.map((t) => (t.id === trade.id ? trade : t)) : [...state.trades, trade];
    update({ trades: next });
    setForm(emptyForm); setEditing(false); setShowForm(false);
  };

  return (
    <div className="space-y-6 fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><NotebookPen className="text-blue-400" /> Trading Journal</h1>
          <p className="text-sm text-slate-400 mt-1">Record every trade. Review weekly. Data is stored locally in your browser.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/mentor" className="btn btn-ghost flex items-center gap-2"><Bot size={15} /> AI Review</Link>
          <button className="btn btn-primary flex items-center gap-2" onClick={() => { setShowForm(!showForm); setForm(emptyForm); setEditing(false); }}><Plus size={16} /> {editing ? "Edit Trade" : "New Trade"}</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { k: "Win Rate", v: `${winRate.toFixed(1)}%`, sub: `${wins.length}W / ${losses.length}L of ${closed.length} closed` },
          { k: "Total P&L", v: fmtINR(totalPnl), sub: totalPnl >= 0 ? "Net profit" : "Net loss — review & fix", color: totalPnl >= 0 ? "text-emerald-400" : "text-red-400" },
          { k: "Avg Win / Avg Loss", v: `${fmtINR(avgWin)} / ${fmtINR(avgLoss)}`, sub: `Risk:Reward 1:${rr.toFixed(2)}` },
          { k: "Max Drawdown", v: fmtINR(maxDD), sub: "Worst peak-to-trough equity dip" },
        ].map((s) => (
          <div key={s.k} className="card p-4">
            <p className="label">{s.k}</p>
            <p className={`mt-1.5 text-lg font-bold tabular ${s.color ?? "text-white"}`}>{s.v}</p>
            <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {(best || worst) && (
        <div className="grid md:grid-cols-2 gap-3">
          {best && <div className="card p-4 flex gap-3 items-start"><TrendingUp className="text-emerald-400 shrink-0" /><div><p className="text-xs font-bold text-emerald-300 tracking-wide">🏆 BEST TRADE</p><p className="font-semibold text-white mt-1">{best.asset} • {best.date}</p><p className="text-sm text-emerald-400 tabular font-semibold">{fmtINR(best.pnl ?? 0)} • {best.strategy || "No strategy recorded"}</p></div></div>}
          {worst && <div className="card p-4 flex gap-3 items-start"><TrendingUp className="text-red-400 shrink-0 rotate-180" /><div><p className="text-xs font-bold text-red-300 tracking-wide">⚠ WORST TRADE</p><p className="font-semibold text-white mt-1">{worst.asset} • {worst.date}</p><p className="text-sm text-red-400 tabular font-semibold">{fmtINR(worst.pnl ?? 0)} • {worst.strategy || "No strategy recorded"}</p><p className="text-xs text-slate-400 mt-1">Lesson: {worst.lessons || "Not recorded — add what went wrong."}</p></div></div>}
        </div>
      )}

      {showForm && (
        <div className="card p-5 space-y-4 fade-up">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-white">{editing ? "Edit Trade" : "Record a Trade"}</h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div><p className="label mb-1.5">Date</p><input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><p className="label mb-1.5">Asset</p><input className="input" placeholder="RELIANCE.NS" value={form.asset} onChange={(e) => setForm({ ...form, asset: e.target.value })} /></div>
            <div><p className="label mb-1.5">Side</p><div className="flex gap-2"><button className={`btn flex-1 ${form.side === "BUY" ? "btn-primary" : "btn-ghost"}`} onClick={() => setForm({ ...form, side: "BUY" })}>BUY</button><button className={`btn flex-1 ${form.side === "SELL" ? "btn-primary" : "btn-ghost"}`} onClick={() => setForm({ ...form, side: "SELL" })}>SELL</button></div></div>
            <div><p className="label mb-1.5">Strategy</p><input className="input" placeholder="VWAP pullback / Breakout" value={form.strategy} onChange={(e) => setForm({ ...form, strategy: e.target.value })} /></div>
            <div><p className="label mb-1.5">Entry Price</p><input type="number" className="input" value={form.entry || ""} onChange={(e) => setForm({ ...form, entry: parseFloat(e.target.value) || 0 })} /></div>
            <div><p className="label mb-1.5">Exit Price</p><input type="number" className="input" value={form.exit || ""} onChange={(e) => setForm({ ...form, exit: parseFloat(e.target.value) || 0 })} /></div>
            <div><p className="label mb-1.5">Stop-Loss</p><input type="number" className="input" value={form.stopLoss || ""} onChange={(e) => setForm({ ...form, stopLoss: parseFloat(e.target.value) || 0 })} /></div>
            <div><p className="label mb-1.5">Position Size (qty)</p><input type="number" className="input" value={form.positionSize || ""} onChange={(e) => setForm({ ...form, positionSize: parseFloat(e.target.value) || 0 })} /></div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div><p className="label mb-1.5">Reason for Entry</p><textarea className="input" rows={2} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Trend + support + confirmation candle…" /></div>
            <div><p className="label mb-1.5">Mistakes Made</p><textarea className="input" rows={2} value={form.mistakes} onChange={(e) => setForm({ ...form, mistakes: e.target.value })} placeholder="Chased breakout, no SL…" /></div>
            <div><p className="label mb-1.5">Lessons Learned</p><textarea className="input" rows={2} value={form.lessons} onChange={(e) => setForm({ ...form, lessons: e.target.value })} placeholder="Wait for confirmation next time…" /></div>
          </div>
          <button className="btn btn-primary flex items-center gap-2" onClick={save}><Save size={16} /> Save Trade</button>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400 border-b border-[#1b2a44]">
                <th className="px-4 py-3">Date</th><th className="px-4 py-3">Asset</th><th className="px-4 py-3">Side</th>
                <th className="px-4 py-3">Entry → Exit</th><th className="px-4 py-3">SL</th><th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Strategy</th><th className="px-4 py-3">P&L</th><th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t.id} className="border-b border-[#13233c] hover:bg-[#0d1830]/60">
                  <td className="px-4 py-3 text-slate-300">{t.date}</td>
                  <td className="px-4 py-3 font-semibold text-white">{t.asset}</td>
                  <td className={`px-4 py-3 font-semibold ${t.side === "BUY" ? "text-emerald-400" : "text-red-400"}`}>{t.side}</td>
                  <td className="px-4 py-3 tabular text-slate-300">{fmt(t.entry)} → {t.exit ? fmt(t.exit) : "Open"}</td>
                  <td className="px-4 py-3 tabular text-slate-300">{t.stopLoss ? fmt(t.stopLoss) : <span className="text-amber-300">⚠ none</span>}</td>
                  <td className="px-4 py-3 tabular text-slate-300">{t.positionSize}</td>
                  <td className="px-4 py-3 text-slate-300">{t.strategy || "—"}</td>
                  <td className={`px-4 py-3 tabular font-bold ${t.pnl === undefined ? "text-slate-500" : t.pnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>{t.pnl === undefined ? "—" : fmtINR(t.pnl)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button className="text-slate-400 hover:text-blue-300" onClick={() => { setForm(t as any); setEditing(true); setShowForm(true); }}><Pencil size={15} /></button>
                      <button className="text-slate-400 hover:text-red-400" onClick={() => update({ trades: state.trades.filter((x) => x.id !== t.id) })}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!hydrated && <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-400">Loading journal…</td></tr>}
              {hydrated && trades.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                  No trades yet. Add your first trade — paper trades count too. A journal is where good traders are made.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
