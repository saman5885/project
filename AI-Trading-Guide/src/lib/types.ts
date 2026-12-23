export interface Trade {
  id: string;
  date: string;
  asset: string;
  side: "BUY" | "SELL";
  entry: number;
  exit: number;
  stopLoss: number;
  positionSize: number; // quantity
  strategy: string;
  reason: string;
  mistakes: string;
  lessons: string;
  pnl?: number; // computed
}

export interface WatchItem {
  symbol: string;
  name: string;
  category: string;
}

export interface UserProfile {
  name: string;
  email: string;
  capital: number;
  riskPerTrade: number; // %
  experience: string;
  goal: string;
  preferredMarkets: string[];
}

export interface Strategy {
  id: string;
  name: string;
  market: string;
  description: string;
  entryRule: string;
  exitRule: string;
  stopLossRule: string;
  riskLevel: "Low" | "Medium" | "High" | "Very High";
  createdAt: string;
}

export interface Lesson {
  id: string;
  level: number;
  title: string;
  hindiTitle: string;
  minutes: number;
  content: string[]; // paragraphs (English)
  hindi: string; // Hindi summary
  example: string;
  exercise: string;
  quiz: { question: string; options: string[]; answer: number; explanation: string }[];
}

export interface AcademyLevel {
  level: number;
  title: string;
  hindi: string;
  focus: string;
  lessons: Lesson[];
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  prevClose: number;
  changePct: number;
  change: number;
  source: "live" | "simulated" | "delayed";
  updatedAt: string;
}

export interface Candle {
  time: string; // YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MentorMessage {
  id: string;
  role: "user" | "mentor";
  text: string;
  ts: number;
}
