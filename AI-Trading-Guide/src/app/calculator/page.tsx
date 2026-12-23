"use client";
import { useState } from "react";
import { Calculator, TrendingUp, Percent, IndianRupee, Scale, Target } from "lucide-react";
import { fmt, fmtINR } from "@/lib/market";

function Result({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-[#1b2a44] bg-[#0d1830] p-3">
      <p className="label">{label}</p>
      <p className="font-bold text-white text-lg tabular mt-1">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function Calculators() {
  // Position size
  const [capital, setCapital] = useState("100000");
  const [riskPct, setRiskPct] = useState("1");
  const [entry, setEntry] = useState("500");
  const [sl, setSl] = useState("480");
  // RR
  const [rrEntry, setRrEntry] = useState("500");
  const [rrSl, setRrSl] = useState("490");
  const [rrTarget, setRrTarget] = useState("520");
  // Compound
  const [inv, setInv] = useState("5000");
  const [years, setYears] = useState("15");
  const [rate, setRate] = useState("12");
  // Brokerage
  const [qty, setQty] = useState("50");
  const [price, setPrice] = useState("500");
  const [brokerType, setBrokerType] = useState<"discount" | "full">("discount");

  const n = (v: string) => parseFloat(v) || 0;
  const riskMoney = n(capital) * (n(riskPct) / 100);
  const riskPerShare = Math.abs(n(entry) - n(sl));
  const positionSize = riskPerShare ? Math.floor(riskMoney / riskPerShare) : 0;

  const rrRisk = Math.abs(n(rrEntry) - n(rrSl));
  const rrReward = Math.abs(n(rrTarget) - n(rrEntry));
  const rrRatio = rrRisk ? rrReward / rrRisk : 0;
  const breakeven = rrRatio ? (100 / (1 + rrRatio)) : 0;

  const monthly = n(inv), months = n(years) * 12, r = n(rate) / 100 / 12;
  const futureValue = r > 0 ? monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r) : monthly * months;
  const totalInvested = monthly * months;

  const turnover = n(qty) * n(price);
  const brokerage = brokerType === "discount" ? Math.min(20, turnover * 0.0003) : turnover * 0.004;
  const stt = turnover * 0.001;
  const exchangeCharges = turnover * 0.0000225;
  const gst = (brokerage + exchangeCharges) * 0.18;
  const totalCharges = brokerage + stt + exchangeCharges + gst;

  const sections = [
    {
      icon: Target, title: "Position Size & Stop-Loss Calculator", desc: "Risk first, size second. Never decide quantity before the stop-loss.",
      inputs: (
        <div className="grid sm:grid-cols-2 gap-3">
          <div><p className="label mb-1.5">Capital (₹)</p><input type="number" className="input" value={capital} onChange={(e) => setCapital(e.target.value)} /></div>
          <div><p className="label mb-1.5">Risk per trade (%)</p><input type="number" className="input" value={riskPct} onChange={(e) => setRiskPct(e.target.value)} /></div>
          <div><p className="label mb-1.5">Entry price</p><input type="number" className="input" value={entry} onChange={(e) => setEntry(e.target.value)} /></div>
          <div><p className="label mb-1.5">Stop-loss price</p><input type="number" className="input" value={sl} onChange={(e) => setSl(e.target.value)} /></div>
        </div>
      ),
      results: (
        <div className="grid grid-cols-2 gap-3">
          <Result label="Risk amount" value={fmtINR(riskMoney)} sub={`${riskPct}% of capital`} />
          <Result label="Risk per share" value={fmt(riskPerShare)} />
          <Result label="Position size" value={`${positionSize} shares`} sub="Buy no more than this" />
          <Result label="Max loss if SL hits" value={fmtINR(positionSize * riskPerShare)} sub="Acceptable by design" />
        </div>
      ),
    },
    {
      icon: Scale, title: "Risk-to-Reward Calculator", desc: "With 1:2 RR, a 34% win rate is enough to break even. Quality beats quantity.",
      inputs: (
        <div className="grid sm:grid-cols-3 gap-3">
          <div><p className="label mb-1.5">Entry</p><input type="number" className="input" value={rrEntry} onChange={(e) => setRrEntry(e.target.value)} /></div>
          <div><p className="label mb-1.5">Stop-loss</p><input type="number" className="input" value={rrSl} onChange={(e) => setRrSl(e.target.value)} /></div>
          <div><p className="label mb-1.5">Target</p><input type="number" className="input" value={rrTarget} onChange={(e) => setRrTarget(e.target.value)} /></div>
        </div>
      ),
      results: (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Result label="Risk" value={fmt(rrRisk)} /><Result label="Reward" value={fmt(rrReward)} />
          <Result label="Risk : Reward" value={`1 : ${rrRatio.toFixed(2)}`} sub={rrRatio >= 1.5 ? "✅ Acceptable" : "⚠ Below 1:1.5 — skip"} />
          <Result label="Break-even win rate" value={`${breakeven.toFixed(1)}%`} />
        </div>
      ),
    },
    {
      icon: TrendingUp, title: "Compound Growth (SIP) Calculator", desc: "Time in the market beats timing the market. Start early, stay invested.",
      inputs: (
        <div className="grid sm:grid-cols-3 gap-3">
          <div><p className="label mb-1.5">Monthly SIP (₹)</p><input type="number" className="input" value={inv} onChange={(e) => setInv(e.target.value)} /></div>
          <div><p className="label mb-1.5">Years</p><input type="number" className="input" value={years} onChange={(e) => setYears(e.target.value)} /></div>
          <div><p className="label mb-1.5">Expected return (% p.a.)</p><input type="number" className="input" value={rate} onChange={(e) => setRate(e.target.value)} /></div>
        </div>
      ),
      results: (
        <div className="grid grid-cols-3 gap-3">
          <Result label="Total invested" value={fmtINR(totalInvested)} />
          <Result label="Wealth created" value={fmtINR(futureValue - totalInvested)} sub="From compounding" />
          <Result label="Future value" value={fmtINR(futureValue)} sub="Assumes steady returns — not guaranteed" />
        </div>
      ),
    },
    {
      icon: IndianRupee, title: "Brokerage & Charges Calculator", desc: "Estimated charges for an equity delivery trade. Check your broker's exact slab.",
      inputs: (
        <div className="grid sm:grid-cols-3 gap-3 items-end">
          <div><p className="label mb-1.5">Quantity</p><input type="number" className="input" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
          <div><p className="label mb-1.5">Price per share</p><input type="number" className="input" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
          <div><p className="label mb-1.5">Broker type</p>
            <div className="flex gap-2">
              <button className={`btn flex-1 ${brokerType === "discount" ? "btn-primary" : "btn-ghost"}`} onClick={() => setBrokerType("discount")}>Discount</button>
              <button className={`btn flex-1 ${brokerType === "full" ? "btn-primary" : "btn-ghost"}`} onClick={() => setBrokerType("full")}>Full-service</button>
            </div>
          </div>
        </div>
      ),
      results: (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Result label="Turnover" value={fmtINR(turnover)} />
          <Result label="Brokerage" value={fmtINR(brokerage)} />
          <Result label="STT + Exchange + GST" value={fmtINR(stt + exchangeCharges + gst)} />
          <Result label="Total charges" value={fmtINR(totalCharges)} sub="Deduct from your profit" />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Calculator className="text-blue-400" /> Risk Management Calculators</h1>
        <p className="text-sm text-slate-400 mt-1">Capital preservation tools — position size, stop-loss, risk %, risk-to-reward, compounding &amp; brokerage.</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        {sections.map((s) => (
          <div key={s.title} className="card p-5 space-y-4">
            <div>
              <h2 className="font-semibold text-white flex items-center gap-2"><s.icon size={18} className="text-blue-400" /> {s.title}</h2>
              <p className="text-sm text-slate-400 mt-1">{s.desc}</p>
            </div>
            {s.inputs}
            {s.results}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 flex items-center gap-2"><Percent size={13} /> Charges are estimates (STT 0.1%, exchange 0.00225%, GST 18% on brokerage). Actual rates vary by broker and order type.</p>
    </div>
  );
}
