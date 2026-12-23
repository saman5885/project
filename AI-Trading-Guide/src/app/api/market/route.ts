import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Proxies Yahoo Finance chart data (no API key required).
 * Source is honestly labelled: Yahoo data is typically delayed (~15 min) for Indian equities.
 * If the upstream fails, the client falls back to clearly-labelled simulated data.
 */
export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol") ?? "";
  const range = req.nextUrl.searchParams.get("range") ?? "3mo";
  const interval = req.nextUrl.searchParams.get("interval") ?? "1d";
  if (!symbol || symbol.length > 20) {
    return NextResponse.json({ error: "Invalid symbol" }, { status: 400 });
  }
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result?.timestamp) throw new Error("no timestamps");
    const q = result.indicators?.quote?.[0] ?? {};
    const candles = result.timestamp.map((t: number, i: number) => ({
      time: new Date(t * 1000).toISOString().slice(0, 10),
      open: q.open?.[i], high: q.high?.[i], low: q.low?.[i], close: q.close?.[i], volume: q.volume?.[i] ?? 0,
    })).filter((c: Record<string, unknown>) => c.open && c.close);
    if (candles.length < 10) throw new Error("insufficient data");
    return NextResponse.json({
      symbol,
      source: "delayed", // Yahoo Finance delayed data for Indian markets
      updatedAt: new Date().toISOString(),
      meta: result.meta,
      candles,
    });
  } catch (err) {
    return NextResponse.json({ error: "upstream unavailable", detail: String(err) }, { status: 502 });
  }
}
