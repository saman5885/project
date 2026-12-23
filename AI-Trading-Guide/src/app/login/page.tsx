"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, UserPlus, LogIn } from "lucide-react";
import { getAuthUsers, setAuthUsers, sha256, useStore } from "@/lib/store";

export default function Login() {
  const router = useRouter();
  const { update } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@") || password.length < 6) { setError("Enter a valid email and a password of at least 6 characters."); return; }
    setBusy(true);
    const users = getAuthUsers();
    const hash = await sha256(email.toLowerCase() + ":" + password);
    if (mode === "register") {
      if (users.some((u) => u.email === email.toLowerCase())) { setError("An account with this email already exists. Please login."); setBusy(false); return; }
      if (!name.trim()) { setError("Please enter your display name."); setBusy(false); return; }
      setAuthUsers([...users, { email: email.toLowerCase(), passHash: hash, name: name.trim() }]);
      update({ session: email.toLowerCase(), user: { name: name.trim(), email: email.toLowerCase(), capital: 50000, riskPerTrade: 1, experience: "Beginner", goal: "", preferredMarkets: [] } });
    } else {
      const found = users.find((u) => u.email === email.toLowerCase() && u.passHash === hash);
      if (!found) { setError("Invalid email or password. Try registering if you are new here."); setBusy(false); return; }
      update({ session: found.email, user: { name: found.name, email: found.email, capital: 50000, riskPerTrade: 1, experience: "Beginner", goal: "", preferredMarkets: [] } });
    }
    setBusy(false);
    router.push("/dashboard");
  };

  return (
    <div className="max-w-md mx-auto pt-10 fade-up">
      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-xl">📈</div>
          <div>
            <h1 className="text-xl font-bold text-white">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
            <p className="text-sm text-slate-400">AI Trading Guide • Personal mentor</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-6">
          <button className={`btn ${mode === "login" ? "btn-primary" : "btn-ghost"}`} onClick={() => setMode("login")}>Login</button>
          <button className={`btn ${mode === "register" ? "btn-primary" : "btn-ghost"}`} onClick={() => setMode("register")}>Register</button>
        </div>

        <form onSubmit={submit} className="space-y-4 mt-6">
          {mode === "register" && (
            <div><p className="label mb-1.5">Full name</p><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav Sharma" /></div>
          )}
          <div><p className="label mb-1.5">Email</p><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
          <div><p className="label mb-1.5">Password (min 6 characters)</p><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button className="btn btn-primary w-full flex items-center justify-center gap-2" disabled={busy}>
            {mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />} {busy ? "Please wait…" : mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        <p className="text-xs text-slate-500 mt-5 flex gap-2 leading-relaxed">
          <ShieldCheck size={15} className="shrink-0 text-emerald-400" />
          Authentication is local to this browser (SHA-256 hashed passwords stored in your browser). For production, connect a real backend (Next.js API routes + PostgreSQL + JWT) — the UI is ready for that swap.
        </p>
      </div>
    </div>
  );
}
