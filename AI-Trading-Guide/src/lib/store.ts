import { useEffect, useState, useCallback } from "react";
import type { Strategy, Trade, UserProfile, WatchItem } from "./types";
import { DEFAULT_WATCHLIST } from "./data";

const KEY = "ai-trading-guide:v1";

export interface StoreState {
  user: UserProfile | null;
  session: string | null;
  trades: Trade[];
  watchlist: WatchItem[];
  strategies: Strategy[];
  progress: Record<string, boolean>; // lessonId -> completed
  quizScores: Record<string, number>;
  goals: string[];
}

const DEFAULT_STATE: StoreState = {
  user: null, session: null, trades: [], watchlist: DEFAULT_WATCHLIST,
  strategies: [], progress: {}, quizScores: {}, goals: [],
};

function load(): StoreState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_STATE;
}

function save(state: StoreState) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

export function useStore() {
  const [state, setState] = useState<StoreState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
    const onChange = () => setState(load());
    window.addEventListener("atg:store-changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("atg:store-changed", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const update = useCallback((patch: Partial<StoreState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      save(next);
      return next;
    });
  }, []);

  return { state, update, hydrated };
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface AuthUser { email: string; passHash: string; name: string; }

export function getAuthUsers(): AuthUser[] {
  try { return JSON.parse(localStorage.getItem("atg:users") ?? "[]"); } catch { return []; }
}
export function setAuthUsers(users: AuthUser[]) {
  localStorage.setItem("atg:users", JSON.stringify(users));
}
