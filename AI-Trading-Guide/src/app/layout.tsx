import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "AI Trading Guide — Personal Trading Mentor",
  description: "AI-powered personal trading mentor, academy, journal, risk tools and market dashboard for Indian markets.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 min-w-0 lg:ml-64">
            <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">{children}</main>
            <footer className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-8 text-xs text-slate-500">
              <div className="border-t border-[#1b2a44] pt-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
                <p>AI Trading Guide — Educational platform. Analysis is for learning only, not personalized investment advice. Trading involves substantial risk of loss.</p>
                <p>Market data: delayed / simulated when labelled. No profits are ever guaranteed.</p>
              </div>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
