"use client";
import { useEffect, useRef, useState } from "react";
import { Bot, Send, ChartLine, NotebookPen, Sparkles, ShieldAlert } from "lucide-react";
import { INDICES, DEFAULT_WATCHLIST } from "@/lib/data";
import { fetchMarketData } from "@/lib/market";
import { analyzeChartReply, journalReviewReply, mentorAnswer } from "@/lib/knowledge";
import { useStore } from "@/lib/store";
import type { MentorMessage } from "@/lib/types";

const QUICK = [
  "Explain RSI in simple Hindi",
  "What is a hammer candle?",
  "How do I calculate position size?",
  "Explain risk-to-reward ratio",
  "What is VWAP?",
  "How do I review my trading journal?",
  "Why should beginners avoid options?",
  "Support and resistance in Hindi",
];

export default function Mentor() {
  const { state, hydrated } = useStore();
  const [messages, setMessages] = useState<MentorMessage[]>([
    { id: "welcome", role: "mentor", text: "नमस्ते! मैं आपका AI Trading Mentor हूँ।\n\nमैं अवधारणाएँ सरल हिंदी में समझाता हूँ, चार्ट और इंडिकेटर्स का विश्लेषण करता हूँ, सेटअप की समीक्षा करता हूँ और आपके जर्नल की गलतियाँ ढूँढता हूँ।\n\nमैं BUY/SELL सिग्नल नहीं देता — मैं बताता हूँ कि कोई विश्लेषण क्यों सही लगता है, और क्या उसे गलत साबित करेगा।\n\nपूछें: 'Explain RSI', 'What is MACD?', 'How to calculate position size?'", ts: Date.now() },
  ]);
  const [input, setInput] = useState("");
  const [symbol, setSymbol] = useState("RELIANCE.NS");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages]);

  const push = (role: "user" | "mentor", text: string) =>
    setMessages((m) => [...m, { id: Math.random().toString(36).slice(2), role, text, ts: Date.now() }]);

  const send = async (raw?: string) => {
    const q = (raw ?? input).trim();
    if (!q || busy) return;
    setInput("");
    push("user", q);
    setBusy(true);
    await new Promise((r) => setTimeout(r, 350));
    const reply = mentorAnswer(q);
    push("mentor", `**${reply.title}**\n\n${reply.body.join("\n\n")}\n\n🇮🇳 ${reply.hindi}${reply.tips ? "\n\n💡 Key tips:\n" + reply.tips.map((t) => `• ${t}`).join("\n") : ""}${reply.disclaimer ? `\n\n⚠️ ${reply.disclaimer}` : ""}`);
    setBusy(false);
  };

  const analyzeChart = async () => {
    if (busy) return;
    setBusy(true);
    push("user", `Analyse the chart for ${symbol}`);
    const { candles, source } = await fetchMarketData(symbol);
    const name = DEFAULT_WATCHLIST.find((w) => w.symbol === symbol)?.name ?? INDICES.find((i) => i.symbol === symbol)?.name ?? symbol;
    const reply = analyzeChartReply(symbol, name, candles);
    push("mentor", `**${reply.title}** [data: ${source.toUpperCase()}]\n\n${reply.body.join("\n\n")}\n\n🇮🇳 ${reply.hindi}\n\n⚠️ ${reply.disclaimer ?? ""}`);
    setBusy(false);
  };

  const reviewJournal = () => {
    if (busy) return;
    push("user", "Review my trading journal");
    const reply = journalReviewReply(state.trades);
    push("mentor", `**${reply.title}**\n\n${reply.body.join("\n\n")}\n\n🇮🇳 ${reply.hindi}${reply.tips ? "\n\n💡 " + reply.tips.join(" • ") : ""}`);
  };

  return (
    <div className="space-y-5 fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Bot className="text-blue-400" /> AI Trading Mentor</h1>
        <p className="text-sm text-slate-400 mt-1">Simple Hindi + English explanations • Analysis with <b className="text-white">reasons</b>, never blind BUY/SELL signals.</p>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="flex items-center gap-2 text-sm"><ChartLine className="text-emerald-400" /> Analyse a chart:</div>
        <select className="input !w-auto flex-1 sm:flex-none" value={symbol} onChange={(e) => setSymbol(e.target.value)}>
          {[...INDICES, ...DEFAULT_WATCHLIST].map((s) => <option key={s.symbol} value={s.symbol}>{s.name}</option>)}
        </select>
        <button className="btn btn-primary" onClick={analyzeChart} disabled={busy}>Analyse Chart</button>
        <button className="btn btn-ghost flex items-center gap-2" onClick={reviewJournal} disabled={busy}><NotebookPen size={15} /> Review My Journal</button>
      </div>

      <div className="card p-4">
        <div ref={scrollRef} className="h-[520px] overflow-y-auto pr-2 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "bg-blue-600 text-white" : "bg-[#0d1830] border border-[#1b2a44] text-slate-100"}`}>
                {m.role === "mentor" && <p className="text-[11px] font-bold tracking-wide text-blue-300 mb-1.5 flex items-center gap-1"><Sparkles size={12} /> AI MENTOR</p>}
                {m.text}
              </div>
            </div>
          ))}
          {busy && <p className="text-sm text-slate-400 animate-pulse">Mentor is thinking… 🤔</p>}
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {QUICK.map((q) => (
            <button key={q} onClick={() => send(q)} className="chip px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:border-blue-500/50">{q}</button>
          ))}
        </div>
        <form className="flex gap-2 mt-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input className="input flex-1" placeholder="Ask anything — 'Explain MACD', 'What is a doji?', 'How much risk per trade?'" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn btn-primary flex items-center gap-2" disabled={busy}><Send size={16} /> Ask</button>
        </form>
      </div>

      <div className="flex items-start gap-2 text-xs px-3 py-2 rounded-lg border border-amber-500/30 bg-amber-500/5 text-amber-200">
        <ShieldAlert size={14} className="shrink-0" />
        <span>The mentor is an educational assistant, not a SEBI-registered advisor. It explains concepts and evaluates setups you provide — it does not guarantee profits or replace your own research.</span>
      </div>
    </div>
  );
}
