"use client";
import Link from "next/link";
import { Layers, AlertTriangle } from "lucide-react";
import { CATEGORIES } from "@/lib/data";

const RISK_COLOR: Record<string, string> = {
  "Low": "text-emerald-400 border-emerald-500/40",
  "Medium": "text-blue-400 border-blue-500/40",
  "Low–Medium": "text-emerald-400 border-emerald-500/40",
  "High": "text-amber-400 border-amber-500/40",
  "Very High": "text-red-400 border-red-500/40",
};

export default function Categories() {
  return (
    <div className="space-y-6 fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Layers className="text-blue-400" /> Trading Categories</h1>
        <p className="text-sm text-slate-400 mt-1">8 markets, each with different risk, holding period and strategy. Learn before you trade any of them.</p>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {CATEGORIES.map((c) => (
          <div key={c.id} className="card p-5 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{c.icon}</span>
                <div>
                  <h2 className="font-semibold text-white">{c.name}</h2>
                  <p className="text-xs text-slate-400">{c.hindi}</p>
                </div>
              </div>
              <span className={`text-[11px] font-bold px-2 py-1 rounded-full border ${RISK_COLOR[c.risk] ?? ""}`}>{c.risk} RISK</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed mt-3">{c.desc}</p>
            <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
              <div className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-2.5"><p className="text-slate-400">Holding period</p><p className="text-white font-medium mt-0.5">{c.holding}</p></div>
              <div className="rounded-lg border border-[#1b2a44] bg-[#0d1830] p-2.5"><p className="text-slate-400">Min. capital</p><p className="text-white font-medium mt-0.5">{c.capital}</p></div>
            </div>
            <p className="text-sm text-slate-300 mt-4"><b className="text-white">Strategy:</b> {c.strategy}</p>
            <p className="text-sm text-slate-300 mt-2"><b className="text-white">Example:</b> {c.example}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
              {c.rules.map((r) => <li key={r} className="flex gap-2"><AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />{r}</li>)}
            </ul>
            <div className="flex gap-2 mt-5 pt-4 border-t border-[#1b2a44]">
              <Link href="/academy" className="btn btn-ghost flex-1 text-center text-sm">Learn in Academy</Link>
              <Link href="/setup" className="btn btn-primary flex-1 text-center text-sm">Analyse a Setup</Link>
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-400">⚠️ Higher risk categories (options, futures, crypto) can lose more than your initial margin. Start with stocks, swing and long-term investing. Never use leverage beyond what you fully understand.</p>
    </div>
  );
}
