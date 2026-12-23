"use client";
import { useMemo, useState } from "react";
import { GraduationCap, CheckCircle2, Circle, Clock, Trophy, PlayCircle, Award } from "lucide-react";
import { ACADEMY } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Academy() {
  const { state, update, hydrated } = useStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [quizSel, setQuizSel] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  const allLessons = useMemo(() => ACADEMY.flatMap((lv) => lv.lessons), []);
  const completedCount = Object.values(state.progress).filter(Boolean).length;
  const overallPct = Math.round((completedCount / allLessons.length) * 100);

  const lesson = allLessons.find((l) => l.id === selected);
  const level = ACADEMY.find((lv) => lv.level === lesson?.level);

  const completeLesson = (id: string) => update({ progress: { ...state.progress, [id]: true } });
  const checkQuiz = (idx: number) => {
    setQuizDone(true);
    if (lesson && lesson.quiz[idx]) {
      const score = quizSel === lesson.quiz[idx].answer ? 1 : 0;
      update({ quizScores: { ...state.quizScores, [lesson.id + ":" + idx]: score } });
    }
  };

  return (
    <div className="space-y-6 fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><GraduationCap className="text-blue-400" /> Learning Academy</h1>
        <p className="text-sm text-slate-400 mt-1">10 levels • {allLessons.length} lessons • Hindi + English • Quizzes &amp; practical exercises</p>
      </div>

      <div className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between text-sm"><p className="font-semibold text-white">Overall Progress</p><p className="text-emerald-400 font-semibold">{completedCount} / {allLessons.length} lessons ({overallPct}%)</p></div>
          <div className="h-3 rounded-full bg-[#0d1830] border border-[#1b2a44] mt-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all" style={{ width: `${overallPct}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-amber-300 font-semibold"><Award size={18} /> {overallPct === 100 ? "🏆 Academy Master!" : overallPct >= 50 ? "🔥 Halfway there!" : "Keep going — Level 1 first!"}</div>
      </div>

      <div className="grid lg:grid-cols-5 gap-4 items-start">
        <div className="lg:col-span-2 space-y-3">
          {ACADEMY.map((lv) => {
            const done = lv.lessons.filter((l) => state.progress[l.id]).length;
            return (
              <div key={lv.level} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-blue-400">LEVEL {lv.level}</p>
                    <h3 className="font-semibold text-white">{lv.title}</h3>
                    <p className="text-xs text-slate-400">{lv.hindi} • {lv.focus}</p>
                  </div>
                  <span className="text-xs font-semibold text-slate-300">{done}/{lv.lessons.length}</span>
                </div>
                <div className="mt-3 space-y-1">
                  {lv.lessons.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => { setSelected(l.id); setQuizSel(null); setQuizDone(false); }}
                      className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm border transition-colors ${selected === l.id ? "border-blue-500/60 bg-blue-600/10 text-white" : "border-transparent hover:bg-[#0d1830] text-slate-300"}`}
                    >
                      {state.progress[l.id] ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0" /> : <Circle size={16} className="text-slate-500 shrink-0" />}
                      <span className="flex-1">{l.id} — {l.title}</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1"><Clock size={11} />{l.minutes}m</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-3">
          {!lesson ? (
            <div className="card p-8 text-center">
              <PlayCircle size={40} className="mx-auto text-blue-400" />
              <h2 className="text-lg font-semibold text-white mt-3">Pick a lesson to begin</h2>
              <p className="text-sm text-slate-400 mt-1">Start with <b className="text-white">Level 1: Trading Fundamentals</b> and work upward. Complete lessons to build your streak.</p>
            </div>
          ) : (
            <div className="card p-6 space-y-5 fade-up">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-blue-400">LEVEL {level?.level} • {level?.title}</p>
                <h2 className="text-2xl font-bold text-white mt-1">{lesson.title}</h2>
                <p className="text-slate-300">{lesson.hindiTitle} • {lesson.minutes} minutes</p>
              </div>
              <div className="space-y-3 text-[15px] leading-relaxed text-slate-200">
                {lesson.content.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                <p className="text-xs font-bold tracking-wide text-emerald-300 mb-1">🇮🇳 HINDI SUMMARY</p>
                <p className="text-sm text-slate-100 leading-relaxed">{lesson.hindi}</p>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                <p className="text-xs font-bold tracking-wide text-amber-300 mb-1">💡 PRACTICAL EXAMPLE</p>
                <p className="text-sm text-slate-100 leading-relaxed">{lesson.example}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
                <p className="text-xs font-bold tracking-wide text-blue-300 mb-1">✍️ EXERCISE</p>
                <p className="text-sm text-slate-100 leading-relaxed">{lesson.exercise}</p>
              </div>

              <div className="border-t border-[#1b2a44] pt-4 space-y-4">
                <h3 className="font-semibold text-white flex items-center gap-2"><Trophy size={16} className="text-amber-400" /> Quick Quiz</h3>
                {lesson.quiz.map((q, qi) => (
                  <div key={qi} className="space-y-2">
                    <p className="text-sm font-medium text-slate-100">{q.question}</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => {
                        const isAnswer = oi === q.answer;
                        const picked = quizSel === oi;
                        return (
                          <button
                            key={oi}
                            onClick={() => { setQuizSel(oi); setQuizDone(false); }}
                            className={`text-left text-sm px-3 py-2 rounded-lg border ${quizDone ? (isAnswer ? "border-emerald-500 bg-emerald-500/10 text-emerald-300" : picked ? "border-red-500 bg-red-500/10 text-red-300" : "border-[#1b2a44] text-slate-400") : picked ? "border-blue-500 bg-blue-600/15 text-white" : "border-[#1b2a44] text-slate-300 hover:border-blue-500/50"}`}
                          >{String.fromCharCode(65 + oi)}. {opt}</button>
                        );
                      })}
                    </div>
                    {quizDone && <p className="text-sm text-slate-300">✅ <b>{quizSel === q.answer ? "Correct!" : "Not quite."}</b> {q.explanation}</p>}
                  </div>
                ))}
                <div className="flex flex-wrap gap-3 pt-2">
                  <button className="btn btn-ghost" onClick={() => checkQuiz(0)} disabled={quizSel === null}>Check Answer</button>
                  <button className="btn btn-primary" onClick={() => completeLesson(lesson.id)}>
                    {state.progress[lesson.id] ? "✓ Completed" : "Mark as Completed"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
