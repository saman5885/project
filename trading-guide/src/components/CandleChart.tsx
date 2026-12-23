"use client";
import { useEffect, useRef } from "react";
import { createChart, ColorType, CrosshairMode } from "lightweight-charts";
import type { Candle } from "@/lib/types";

export default function CandleChart({ candles, height = 420 }: { candles: Candle[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || candles.length === 0) return;
    const chart = createChart(ref.current, {
      width: ref.current.clientWidth,
      height,
      layout: { background: { type: ColorType.Solid, color: "#08101d" }, textColor: "#8ba3c7", fontFamily: "Inter, system-ui" },
      grid: { vertLines: { color: "#13233c" }, horzLines: { color: "#13233c" } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: "#1b2a44" },
      timeScale: { borderColor: "#1b2a44" },
    });
    const series = chart.addCandlestickSeries({
      upColor: "#16c784", downColor: "#ea3943",
      wickUpColor: "#16c784", wickDownColor: "#ea3943",
      borderUpColor: "#16c784", borderDownColor: "#ea3943",
    });
    series.setData(candles.map((c) => ({ time: c.time as any, open: c.open, high: c.high, low: c.low, close: c.close })));
    chart.timeScale().fitContent();
    const onResize = () => chart.applyOptions({ width: ref.current!.clientWidth });
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("resize", onResize); chart.remove(); };
  }, [candles, height]);

  return <div ref={ref} style={{ width: "100%", height }} />;
}
