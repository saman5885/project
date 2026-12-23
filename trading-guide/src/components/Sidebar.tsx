"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, GraduationCap, Bot, NotebookPen, Calculator, TrendingUp,
  Layers, User, LogIn, LogOut, Menu, X, ShieldAlert, Crosshair,
} from "lucide-react";
import { useStore } from "@/lib/store";

const LINKS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard", label: "Market Dashboard", icon: TrendingUp },
  { href: "/mentor", label: "AI Mentor", icon: Bot },
  { href: "/academy", label: "Learning Academy", icon: GraduationCap },
  { href: "/setup", label: "Setup Analysis", icon: Crosshair },
  { href: "/journal", label: "Trading Journal", icon: NotebookPen },
  { href: "/calculator", label: "Risk Calculators", icon: Calculator },
  { href: "/categories", label: "Trading Categories", icon: Layers },
  { href: "/profile", label: "My Profile & Goals", icon: User },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const { state, update, hydrated } = useStore();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);

  return (
    <>
      <button
        className="lg:hidden fixed top-3 left-3 z-50 btn btn-ghost !p-2.5"
        onClick={() => setOpen(!open)} aria-label="Menu"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#070d18] border-r border-[#1b2a44] flex flex-col transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <Link href="/" className="flex items-center gap-3 px-5 pt-6 pb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-600/30">📈</div>
          <div>
            <p className="font-bold leading-tight text-white">AI Trading Guide</p>
            <p className="text-[11px] text-slate-400 tracking-wide">PERSONAL MENTOR • हिंदी + ENGLISH</p>
          </div>
        </Link>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link
                key={href} href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? "bg-blue-600/15 text-blue-300 border border-blue-500/30" : "text-slate-300 hover:bg-[#0d1830] hover:text-white"}`}
              >
                <Icon size={18} className={active ? "text-blue-400" : "text-slate-400"} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 space-y-3">
          <div className="card !rounded-xl p-3 text-xs space-y-1.5">
            <p className="flex items-center gap-1.5 font-semibold text-amber-300"><ShieldAlert size={14} /> Risk First</p>
            <p className="text-slate-400 leading-relaxed">Risk 1–2% per trade. Never guarantee profits. Always use a stop-loss.</p>
          </div>
          {hydrated && state.session && state.user ? (
            <button
              className="btn btn-ghost w-full flex items-center justify-center gap-2"
              onClick={() => { update({ session: null, user: null }); router.push("/"); }}
            >
              <LogOut size={16} /> Logout ({state.user.name.split(" ")[0]})
            </button>
          ) : (
            <Link href="/login" className="btn btn-primary w-full flex items-center justify-center gap-2">
              <LogIn size={16} /> Login / Register
            </Link>
          )}
        </div>
      </aside>
      {open && <div className="lg:hidden fixed inset-0 bg-black/60 z-30" onClick={() => setOpen(false)} />}
    </>
  );
}
