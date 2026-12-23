import type { Candle, Trade } from "./types";
import { analyzeCandles } from "./indicators";
import { fmt } from "./market";

export interface MentorReply {
  title: string;
  body: string[];
  hindi: string;
  tips?: string[];
  disclaimer?: string;
}

const DISCLAIMER = "शिक्षा के लिए विश्लेषण है, व्यक्तिगत निवेश सलाह नहीं। कोई भी ट्रेड लेने से पहले अपना खुद का शोध करें और रिस्क प्रबंधन लागू करें।";

function topic(q: string): string {
  const s = q.toLowerCase();
  if (/(rsi|relative strength)/.test(s)) return "rsi";
  if (/(macd|moving average convergence)/.test(s)) return "macd";
  if (/(ema|exponential moving)/.test(s)) return "ema";
  if (/(sma|simple moving)/.test(s)) return "sma";
  if (/(vwap|volume weighted)/.test(s)) return "vwap";
  if (/(bollinger|band)/.test(s)) return "bollinger";
  if (/(hammer|engulfing|doji|shooting star|morning star|evening star|candle)/.test(s)) return "candles";
  if (/(support|resistance)/.test(s)) return "sr";
  if (/(risk.?to.?reward|rr ratio|reward ratio)/.test(s)) return "rr";
  if (/(stop.?loss|sl\b)/.test(s)) return "stoploss";
  if (/(position size|how many shares|quantity)/.test(s)) return "position";
  if (/(intraday)/.test(s)) return "intraday";
  if (/(swing)/.test(s)) return "swing";
  if (/(option)/.test(s)) return "options";
  if (/(future|leverage)/.test(s)) return "futures";
  if (/(forex|dollar|usd)/.test(s)) return "forex";
  if (/(crypto|bitcoin|btc)/.test(s)) return "crypto";
  if (/(psychology|fear|greed|discipline|revenge)/.test(s)) return "psychology";
  if (/(journal|mistake|review)/.test(s)) return "journal";
  if (/(bull|bear|trend)/.test(s)) return "trend";
  if (/(backtest|test.*strateg)/.test(s)) return "backtest";
  if (/(nifty|bank nifty|sensex|market)/.test(s)) return "market";
  if (/(begin|start|new|learn)/.test(s)) return "beginner";
  if (/(profit|guarantee|rich)/.test(s)) return "profit";
  if (/(buy|sell|signal|should i)/.test(s)) return "signal";
  return "general";
}

export function mentorAnswer(q: string): MentorReply {
  switch (topic(q)) {
    case "rsi": return {
      title: "RSI (Relative Strength Index)",
      body: [
        "RSI is a momentum oscillator that runs from 0 to 100. It compares the strength of recent gains vs recent losses over 14 periods.",
        "Above 70 = overbought (price stretched up, sellers may step in). Below 30 = oversold (price stretched down, buyers may step in).",
        "WHY it works: markets rarely move in a straight line. After a long run up, buyers get exhausted and sellers appear — RSI flags that exhaustion. But oversold does NOT automatically mean buy: a falling knife can keep falling. Always combine RSI with trend and support/resistance.",
        "Advanced use: divergence. Price makes a new low but RSI makes a higher low → selling momentum is weakening. That is a warning, not a guarantee.",
      ],
      hindi: "RSI 70 से ऊपर = ओवरबॉट (बहुत बढ़ चुकी कीमत), 30 से नीचे = ओवरसोल्ड। ओवरसोल्ड में खरीदना खतरनाक हो सकता है — ट्रेंड और सपोर्ट के साथ इस्तेमाल करें।",
      tips: ["Use RSI 14 on daily charts for swing trades", "Look for divergence at major support/resistance", "Never trade RSI alone"],
      disclaimer: DISCLAIMER,
    };
    case "macd": return {
      title: "MACD (Moving Average Convergence Divergence)",
      body: [
        "MACD = 12-period EMA minus 26-period EMA, plus a 9-period signal line. It measures momentum — how fast the short-term trend is strengthening or weakening.",
        "A bullish crossover (MACD line crosses above signal line) means momentum is shifting towards buyers. Bearish crossover means the opposite.",
        "WHY: EMAs smooth price noise. When the fast average overtakes the slow one, buyers are pushing price up faster than before. MACD works best in trending markets and lags in sideways ranges.",
        "Histogram (MACD − signal) tells you whether momentum is accelerating or decelerating before a crossover happens.",
      ],
      hindi: "MACD मोमेंटम को मापता है। जब MACD लाइन सिग्नल लाइन के ऊपर क्रॉस करती है तो खरीदारों का मोमेंटम बढ़ रहा होता है।",
      tips: ["Confirm crossovers with price structure", "Divergence between price and MACD warns of trend exhaustion"],
      disclaimer: DISCLAIMER,
    };
    case "ema": return {
      title: "EMA (Exponential Moving Average)",
      body: [
        "EMA gives more weight to recent prices than older prices, so it reacts faster than SMA. 20 EMA tracks short-term trend, 50 EMA medium-term, 200 EMA long-term.",
        "WHY traders use it: support and resistance become dynamic — price often bounces off the 20/50 EMA in trending markets because traders use it as a reference level.",
        "Golden cross (50 EMA above 200 EMA) suggests a long-term uptrend; death cross suggests downtrend. These confirm trends — they do not predict them.",
      ],
      hindi: "EMA हाल की कीमतों को ज़्यादा महत्व देता है, इसलिए यह तेज़ प्रतिक्रिया देता है। 20 EMA छोटा ट्रेंड, 200 EMA लंबा ट्रेंड दिखाता है।",
      tips: ["In uptrends, buy pullbacks to 20 EMA", "In downtrends, sell rallies to 20 EMA"],
      disclaimer: DISCLAIMER,
    };
    case "sma": return {
      title: "SMA (Simple Moving Average)",
      body: [
        "SMA is the simple average of the last N closing prices. The 200-day SMA is the most watched line in global markets — price above it is generally considered in a long-term uptrend.",
        "WHY it works: it smooths volatility and reveals the underlying direction. Its lag is a feature for trend confirmation, a bug for fast entries.",
      ],
      hindi: "SMA पिछले N दिनों की औसत कीमत है। 200-दिन का SMA सबसे महत्वपूर्ण माना जाता है — उसके ऊपर कीमत का मतलब लंबा अपट्रेंड।",
      tips: ["Use SMA 50/200 for trend context, not entries"],
      disclaimer: DISCLAIMER,
    };
    case "vwap": return {
      title: "VWAP (Volume Weighted Average Price)",
      body: [
        "VWAP = average price weighted by trading volume. Institutions use it to judge whether they are buying above or below the day's average cost.",
        "WHY intraday traders love it: price above VWAP = buyers in control today; price below VWAP = sellers in control. Pullbacks to VWAP in the morning (9:15–11:15) often bounce.",
        "VWAP resets daily — it is an intraday tool only. Trade only in the direction of VWAP and avoid news spikes.",
      ],
      hindi: "VWAP दिन का वॉल्यूम-भारित औसत दाम है। कीमत VWAP से ऊपर हो तो खरीदार मजबूत हैं। इंट्राडे में यह गतिशील सपोर्ट/रेज़िस्टेंस है।",
      tips: ["VWAP pullback strategy: buy bounce above VWAP, SL below VWAP", "Avoid VWAP trades after 2:30 PM"],
      disclaimer: DISCLAIMER,
    };
    case "bollinger": return {
      title: "Bollinger Bands",
      body: [
        "Two bands (upper/lower) are placed 2 standard deviations from a 20-period moving average. About 95% of price action stays inside them.",
        "WHY: bands adapt to volatility. When they squeeze together, energy builds — a big move usually follows. Touching the upper band in a range often precedes a fade back to the middle.",
        "Caution: in strong trends, price can ride the upper band for weeks. Bands alone do not tell you to buy or sell — they tell you how stretched price is.",
      ],
      hindi: "बोलिंगर बैंड वोलैटिलिटी के साथ फैलते-सिकुड़ते हैं। बैंड सिकुड़ने पर बड़ा मूव आने की संभावना बढ़ जाती है।",
      tips: ["Squeeze = wait for breakout with volume", "Band walk in trends = do not short strength"],
      disclaimer: DISCLAIMER,
    };
    case "candles": return {
      title: "Candlestick Patterns — The Story Behind the Shapes",
      body: [
        "Each candle = one period of battle between buyers and sellers. The body shows who won; the wicks show where price was rejected.",
        "Hammer (long lower wick in a downtrend): sellers pushed price down, but buyers defended — sentiment may be turning. Shooting Star is the mirror image at tops.",
        "Bullish Engulfing: a green candle fully covering the previous red body — buyers took control and overwhelmed the prior sellers. Bearish Engulfing reverses this.",
        "WHY patterns matter only in context: a hammer at support after a long decline is meaningful. The same hammer mid-range means almost nothing. Always pair patterns with support/resistance and trend.",
        "Doji (open ≈ close): indecision. A gravestone doji at a top or dragonfly doji at a bottom warns the move may reverse — confirm on the next candle.",
      ],
      hindi: "हैमर डाउनट्रेंड में खरीदारों की वापसी दिखाता है, एंगulfिंग में एक रंग की कैंडल दूसरी को पूरी तरह ढकती है। पैटर्न सपोर्ट/रेज़िस्टेंस के पास ही मायने रखता है।",
      tips: ["Confirm reversal candles on the next candle's close", "Never trade a pattern in the middle of nowhere"],
      disclaimer: DISCLAIMER,
    };
    case "sr": return {
      title: "Support & Resistance",
      body: [
        "Support is a zone where buyers have historically stepped in. Resistance is a zone where sellers have appeared. These zones form because many traders remember the same price levels.",
        "WHY they flip: when support breaks, the buyers who defended it are now losing money — they become sellers at that level. That is why broken support often becomes resistance.",
        "Practical rule: use zones (₹495–505), not single lines. Buy near support with SL below the zone; sell near resistance with SL above it. A close beyond a level (not just a wick) is what invalidates the idea.",
      ],
      hindi: "सपोर्ट पर खरीदार आते हैं, रेज़िस्टेंस पर विक्रेता। टूटा हुआ सपोर्ट आगे रेज़िस्टेंस बन जाता है। ज़ोन का इस्तेमाल करें, एक लाइन का नहीं।",
      tips: ["Mark previous highs/lows on daily & weekly charts", "Invalidation = close beyond the level"],
      disclaimer: DISCLAIMER,
    };
    case "rr": return {
      title: "Risk-to-Reward Ratio (RR)",
      body: [
        "RR = (Target − Entry) ÷ (Entry − Stop-Loss). It measures how much you potentially gain per unit of risk.",
        "WHY it matters more than win rate: with 1:2 RR you need only a 34% win rate to break even. With 1:1 you need over 50%. Professionals pick setups where the math works even when they are wrong often.",
        "Rule: never take a trade with RR below 1:1.5 (except high-probability scalps with a written plan).",
      ],
      hindi: "रिस्क-टू-रिवॉर्ड = (टारगेट − एंट्री) ÷ (एंट्री − स्टॉप लॉस)। 1:2 रेशियो में सिर्फ 34% जीतने पर भी ब्रेक-ईवन हो जाता है।",
      tips: ["Calculate RR before every entry", "If RR < 1:1.5, skip the trade"],
      disclaimer: DISCLAIMER,
    };
    case "stoploss": return {
      title: "Stop-Loss — Your Seatbelt",
      body: [
        "A stop-loss is a pre-decided exit that caps your loss. It should be placed at a technical level (below support, below swing low, below VWAP) — not at a random percentage.",
        "WHY: without a stop-loss, a small loss can become an account-destroying loss. The stop-loss turns an emotional decision into a mechanical one.",
        "Place it as an order (GTT/stop) immediately after entry. Never move it against you. Moving it in your favour (trailing) is fine.",
      ],
      hindi: "स्टॉप-लॉस आपकी सुरक्षा बेल्ट है। इसे तकनीकी लेवल पर लगाएँ और एंट्री के तुरंत बाद ऑर्डर करें।",
      tips: ["Never trade without a stop-loss", "Risk 1–2% of capital per trade"],
      disclaimer: DISCLAIMER,
    };
    case "position": return {
      title: "Position Sizing Formula",
      body: [
        "Position Size = (Capital × Risk%) ÷ (Entry Price − Stop-Loss Price).",
        "Example: Capital ₹1,00,000, risk 1% = ₹1,000. Entry ₹500, SL ₹480 → risk ₹20/share → quantity = 50 shares.",
        "WHY: this keeps every trade equally survivable. A ₹20 stop on a ₹500 stock is fine for a small account and dangerous for a huge quantity. Size is what connects your stop-loss to your capital.",
      ],
      hindi: "पोज़ीशन साइज़ = (पूंजी × रिस्क%) ÷ (एंट्री − स्टॉप लॉस)। पहले रिस्क तय करें, फिर मात्रा निकालें।",
      tips: ["Beginners: 1% risk per trade", "Use the Position Size Calculator on this platform"],
      disclaimer: DISCLAIMER,
    };
    case "intraday": return {
      title: "Intraday Trading — Rules of Survival",
      body: [
        "Intraday = open and close positions the same day. The biggest advantage: no overnight gap risk. The biggest danger: constant screen time creates overtrading.",
        "WHY it is hard: intraday moves are driven by noise and news. Without a written setup (VWAP, breakout, momentum), you are just reacting.",
        "Rules: trade only the first 2 hours for VWAP strategies, maximum 2–3 trades, square off by 3:15 PM, never increase size after a loss.",
      ],
      hindi: "इंट्राडे में उसी दिन पोज़ीशन बंद करनी होती है। लिखित सेटअप के बिना ट्रेडिंग सिर्फ अनुमान है।",
      tips: ["Morning session = best liquidity", "Stop after 2 losses in a day"],
      disclaimer: DISCLAIMER,
    };
    case "swing": return {
      title: "Swing Trading",
      body: [
        "Swing trading holds positions for 2–15 days, riding multi-day trends using daily and 4-hour charts.",
        "WHY it suits most people: you trade in the morning, live your life, and review once a day. Less screen time = fewer emotional mistakes.",
        "Core idea: buy pullbacks in an uptrend (higher highs, higher lows). Stop-loss below the last swing low. Target the next resistance or trail with the 20-day EMA.",
      ],
      hindi: "स्विंग ट्रेडिंग में 2-15 दिन पोज़ीशन रखते हैं। अपट्रेंड में पुलबैक पर खरीदें, स्टॉप लॉस पिछले स्विंग लो के नीचे।",
      tips: ["Trade only with the daily trend", "Book 50% at Target 1, trail the rest"],
      disclaimer: DISCLAIMER,
    };
    case "options": return {
      title: "Options Trading — Power with Responsibility",
      body: [
        "Options give you the right (not obligation) to buy (call) or sell (put) at a fixed price. Buyers pay premium and face time decay (theta) every day.",
        "WHY most retail option buyers lose: they buy lottery-ticket OTM options that decay to zero, or sell naked options with unlimited risk.",
        "Safer approach: defined-risk spreads (e.g., buy ATM call + sell OTM call). Max loss is known upfront. Avoid expiry-day gambling and never use leverage you cannot afford to lose entirely.",
      ],
      hindi: "ऑप्शंस में समय आपकी दुश्मनी है — प्रीमियम हर दिन घटता है। नंगे ऑप्शंस बेचना बहुत खतरनाक है; स्प्रेड्स से रिस्क तय करें।",
      tips: ["Only trade spreads as a beginner", "Capital for options: money you can lose fully"],
      disclaimer: DISCLAIMER,
    };
    case "futures": return {
      title: "Futures & Leverage",
      body: [
        "Futures let you control a large position with a small margin — leverage. A 10× leveraged position gains (and loses) 10× faster.",
        "WHY leverage is dangerous: a 10% adverse move can wipe out your entire margin. Margin is not free money; it is borrowed risk.",
        "Only trade futures if you have a proven strategy, a hard stop-loss, and position sizing. Never risk more than 1–2% of capital per futures trade.",
      ],
      hindi: "फ्यूचर्स में छोटी मार्जिन से बड़ी पोज़ीशन चलती है — लाभ भी 10 गुना, नुकसान भी 10 गुना। मार्जिन मुफ्त पैसा नहीं है।",
      tips: ["Stop-loss in the order book, always", "Avoid expiry-week squeezes"],
      disclaimer: DISCLAIMER,
    };
    case "forex": return {
      title: "Forex Trading",
      body: [
        "Forex trades currency pairs (USD/INR, EUR/USD) 24/5. It is the most liquid market in the world — but also extremely volatile around news.",
        "WHY caution in India: only use RBI-compliant, regulated brokers. Trading currency derivatives has specific legal limits for Indian residents.",
        "Strategy basics: trend-following during London/New York overlap, avoid trading 30 minutes around major data releases, and start on demo.",
      ],
      hindi: "फॉरेक्स में करेंसी जोड़ियाँ ट्रेड होती हैं। भारत में सिर्फ RBI-नियमित ब्रोकर ही इस्तेमाल करें और न्यूज़ के समय ट्रेडिंग से बचें।",
      tips: ["Demo account first", "Never use high leverage in forex"],
      disclaimer: DISCLAIMER,
    };
    case "crypto": return {
      title: "Crypto Trading",
      body: [
        "Crypto trades 24/7 with extreme volatility — daily swings of 5–10% are normal. There is no closing bell and no circuit breaker.",
        "WHY most people lose: they trade altcoins with leverage, panic-sell on dips, and buy after pumps.",
        "Safer approach: long-term dollar-cost averaging in BTC/ETH for investing; short-term only with strict stops and small size. Treat crypto money as money you can afford to lose completely.",
      ],
      hindi: "क्रिप्टो 24/7 चलता है और बहुत अस्थिर है। सिर्फ वही पैसा लगाएँ जो पूरी तरह खोने पर भी ठीक रहें।",
      tips: ["Verify exchange legitimacy", "No leverage for beginners"],
      disclaimer: DISCLAIMER,
    };
    case "psychology": return {
      title: "Trading Psychology",
      body: [
        "Fear makes you exit winners early. Greed makes you hold losers. Revenge trading — doubling size after a loss to win it back — is the fastest way to blow up an account.",
        "WHY: the market does not care about your need to recover. A loss is information, not failure. Every professional has losing streaks.",
        "Fixes: written rules, daily loss limits, journaling, and stepping away after 2 losses. Discipline is the only edge that never gets arbitraged away.",
      ],
      hindi: "डर से मुनाफा जल्दी बंद करते हैं, लालच से लॉस पकड़े रहते हैं। लॉस के बाद बदला ट्रेडिंग खाता खत्म कर देती है।",
      tips: ["Daily loss limit: stop after 2 losses", "Journal every trade — emotions included"],
      disclaimer: DISCLAIMER,
    };
    case "journal": return {
      title: "Trading Journal Review",
      body: [
        "A journal is not a diary — it is a laboratory. Record setup, entry, stop-loss, exit, reason, mistakes and lessons for every trade.",
        "WHY: patterns of failure are invisible trade-by-trade but obvious in aggregate. 80% of traders lose not from bad analysis, but from repeating the same behavioural mistakes.",
        "Review weekly: win rate, average win vs average loss, best/worst trades, and the most common mistake. Fix one thing at a time.",
      ],
      hindi: "जर्नल गलतियों को दोहराने से रोकता है। हफ्ते में रिव्यू करें — सबसे आम गलती कौन-सी है, उसे एक-एक करके ठीक करें।",
      tips: ["Use the Journal page on this platform", "Review win rate vs risk-reward together"],
      disclaimer: DISCLAIMER,
    };
    case "trend": return {
      title: "Trends — Trade With the Current",
      body: [
        "Uptrend: higher highs + higher lows. Downtrend: lower highs + lower lows. Range: price bouncing between support and resistance.",
        "WHY: trends persist because buyers and sellers are not evenly distributed. The fastest money is made by buying dips in uptrends and selling rallies in downtrends.",
        "Confirmation: price above rising 20/50 EMA = uptrend bias. A close below the last higher low is the first warning — wait for confirmation before reversing.",
      ],
      hindi: "ट्रेंड के साथ ट्रेड करें — अपट्रेंड में पुलबैक पर खरीदें, डाउनट्रेंड में रैली पर बेचें।",
      tips: ["Check daily trend before any intraday trade", "Higher timeframe trend > lower timeframe noise"],
      disclaimer: DISCLAIMER,
    };
    case "backtest": return {
      title: "Backtesting",
      body: [
        "Backtesting replays your strategy on historical data to see if it would have made money before you risk real capital.",
        "WHY: without evidence, a strategy is just a story. Test 30–50 trades minimum. Avoid look-ahead bias (using future candles) and overfitting (tuning to one stock's past).",
        "After backtesting, paper-trade for 2–4 weeks. Only then risk real money — and start with 1% risk per trade.",
      ],
      hindi: "बैकटेस्टिंग पुराने डेटा पर रणनीति आज़माना है। कम से कम 30-50 ट्रेड्स टेस्ट करें, फिर डेमो पर 2-4 हफ्ते चलाएँ।",
      tips: ["Record win rate + average RR", "A strategy with RR < 1:1.5 and <50% wins needs rework"],
      disclaimer: DISCLAIMER,
    };
    case "market": return {
      title: "Indian Market Overview",
      body: [
        "NIFTY 50 tracks India's 50 largest companies. BANK NIFTY tracks banking stocks. SENSEX tracks the top 30 BSE stocks. India VIX measures expected volatility — above 20 usually signals fear.",
        "WHY breadth matters: if NIFTY rises but only 3 stocks drive it, the move is fragile. Check advance/decline and top gainers/losers on the dashboard.",
        "Market context first, stock second: in a falling market, even good stocks fall. In a rising market, dips are buying opportunities.",
      ],
      hindi: "पहले मार्केट का ट्रेंड देखें, फिर शेयर। गिरते मार्केट में अच्छे शेयर भी गिरते हैं। VIX 20 से ऊपर हो तो डर का संकेत है।",
      tips: ["Check India VIX before trading options", "Watch NIFTY trend before stock trades"],
      disclaimer: DISCLAIMER,
    };
    case "beginner": return {
      title: "Beginner's Roadmap",
      body: [
        "Step 1: Learn the basics (Level 1–2 of the Academy) — markets, candles, orders.",
        "Step 2: Master technical analysis (Levels 3–5) — RSI, MACD, support/resistance.",
        "Step 3: Learn risk management (Level 6) BEFORE you risk real money. Position sizing and stop-losses protect capital.",
        "Step 4: Paper trade 2–4 weeks. Step 5: Start small — 1% risk per trade, max 2 trades a day.",
        "The goal of the first year is not profit. It is surviving, learning, and building discipline.",
      ],
      hindi: "पहले सीखें, फिर ट्रेड करें। पहले साल का लक्ष्य मुनाफा नहीं — सीखना और अनुशासन बनाना है।",
      tips: ["Complete Levels 1–3 in the Academy", "Open a demo account and practice"],
      disclaimer: DISCLAIMER,
    };
    case "profit": return {
      title: "About Profits — Honest Talk",
      body: [
        "No mentor, course, or AI can guarantee profits. Anyone who promises guaranteed returns is either ignorant or dishonest.",
        "WHY: markets are uncertain. Even the best traders lose money regularly. What professionals control is risk, not outcomes.",
        "Focus on process: good setups, proper size, stop-losses, and journaling. Profit is a by-product of consistency over years, not a daily goal.",
      ],
      hindi: "कोई भी मुनाफे की गारंटी नहीं दे सकता। प्रोफेशनल आउटकम नहीं, रिस्क कंट्रोल करते हैं।",
      tips: ["If someone promises guaranteed profit, walk away", "Judge yourself by process, not daily P&L"],
      disclaimer: DISCLAIMER,
    };
    case "signal": return {
      title: "I Don't Give Blind BUY/SELL Signals",
      body: [
        "A signal without reasoning is gambling, not trading. I will analyse a setup and explain WHY it makes sense — trend, support/resistance, indicators, risk-reward, and what invalidates it.",
        "To evaluate a setup, tell me: asset name, entry price, stop-loss and target. Or use the Setup Analysis tool — it computes RR, risk assessment and invalidation conditions for you.",
        "Remember: every trade has a real chance of loss. Education helps you decide; it does not remove risk.",
      ],
      hindi: "सिर्फ BUY/SELL कहना सही तरीका नहीं। मैं बताता हूँ कि सेटअप क्यों सही है — ट्रेंड, सपोर्ट, रिस्क-रिवॉर्ड और कब विचार गलत साबित होगा।",
      tips: ["Use the Setup Analysis tool for structured evaluation", "Always define stop-loss before entry"],
      disclaimer: DISCLAIMER,
    };
    default: return {
      title: "AI Trading Mentor",
      body: [
        "I can explain trading concepts in simple Hindi and English, analyse charts and indicators, explain candlestick patterns, support/resistance, RSI, MACD, EMA, SMA, VWAP and Bollinger Bands, evaluate setups, and review your journal.",
        "Try asking: 'Explain RSI in Hindi', 'What is a hammer candle?', 'How do I calculate position size?', or 'Explain risk-to-reward'.",
        "For a chart analysis, select a stock on the Dashboard — the mentor can then explain its trend, indicators and levels.",
      ],
      hindi: "मैं सरल हिंदी में अवधारणाएँ समझा सकता हूँ, चार्ट का विश्लेषण कर सकता हूँ और आपके सेटअप की समीक्षा कर सकता हूँ।",
      tips: ["Ask about any indicator or pattern", "Paste a setup (entry, SL, target) for evaluation"],
      disclaimer: DISCLAIMER,
    };
  }
}

export function analyzeChartReply(symbol: string, name: string, candles: Candle[]): MentorReply {
  const a = analyzeCandles(candles);
  const vwapVal = candles.length ? ((): number => {
    let pv = 0, vol = 0;
    for (const c of candles.slice(-20)) { pv += ((c.high + c.low + c.close) / 3) * c.volume; vol += c.volume; }
    return vol ? pv / vol : 0;
  })() : 0;
  const entry = a.last.close;
  const sl = a.trend.direction === "down" ? a.sr.resistance * 1.005 : a.sr.support * 0.995;
  const t1 = a.trend.direction === "down" ? entry * 0.985 : entry * 1.02;
  const risk = Math.abs(entry - sl);
  const reward = Math.abs(t1 - entry);
  const rr = risk ? reward / risk : 0;
  const sourceNote = "This analysis is generated from the chart data shown on the dashboard. If the data source is marked 'simulated', treat the numbers as an educational example, not real market data.";
  return {
    title: `${name} (${symbol}) — Technical Analysis`,
    body: [
      `Current price: ${fmt(entry)} (last candle close). 20-candle VWAP: ${fmt(vwapVal)}.`,
      `Trend: ${a.trend.trend} (score ${a.trend.score}/100). WHY: price is ${a.last.close > a.bb.mid ? "above" : "below"} its 20-period moving average and the ${a.trend.direction === "up" ? "higher highs / higher lows structure" : a.trend.direction === "down" ? "lower highs / lower lows structure" : "range structure"} dominates the recent 90 candles.`,
      `Support: ${fmt(a.sr.support)} | Resistance: ${fmt(a.sr.resistance)}. These are the recent swing low/high — the levels where buyers and sellers have actually battled.`,
      ...a.signals,
      `Educational setup example (long bias only if trend is up): Entry ${fmt(entry)}, Stop-loss ${fmt(sl)}, Target 1 ${fmt(t1)} → Risk ${fmt(risk)} vs Reward ${fmt(reward)} = RR 1:${rr.toFixed(2)}. ${rr < 1.5 ? "RR is below 1:1.5 — this setup is NOT attractive as-is; wait for a better entry near support." : "RR is acceptable — but only enter if the next candle confirms (e.g., bullish engulfing at support). "}`,
      `Invalidation: a daily close below ${fmt(a.sr.support)} cancels the long idea entirely. This is an educational analysis, not a recommendation.`,
      sourceNote,
    ],
    hindi: `ट्रेंड: ${a.trend.trend}। सपोर्ट ${fmt(a.sr.support)}, रेज़िस्टेंस ${fmt(a.sr.resistance)}। RSI ${a.rsi.toFixed(0)} है। एंट्री से पहले RR और स्टॉप-लॉस ज़रूर तय करें।`,
    tips: ["Wait for confirmation candle before entry", "Use the Setup Analysis tool to test your own levels"],
    disclaimer: DISCLAIMER,
  };
}

export function journalReviewReply(trades: Trade[]): MentorReply {
  if (trades.length === 0) {
    return {
      title: "Journal Review",
      body: ["Your journal is empty. Add your first trades (even paper trades) so I can review your mistakes and patterns. A journal with 10+ trades reveals real behavioural patterns."],
      hindi: "पहले जर्नल में ट्रेड जोड़ें — तब मैं आपकी गलतियों और पैटर्न की समीक्षा कर सकता हूँ।",
      disclaimer: DISCLAIMER,
    };
  }
  const withPnl = trades.filter((t) => t.pnl !== undefined);
  const wins = withPnl.filter((t) => (t.pnl ?? 0) > 0);
  const losses = withPnl.filter((t) => (t.pnl ?? 0) <= 0);
  const winRate = withPnl.length ? (wins.length / withPnl.length) * 100 : 0;
  const total = withPnl.reduce((s, t) => s + (t.pnl ?? 0), 0);
  const avgWin = wins.length ? wins.reduce((s, t) => s + (t.pnl ?? 0), 0) / wins.length : 0;
  const avgLoss = losses.length ? losses.reduce((s, t) => s + (t.pnl ?? 0), 0) / losses.length : 0;
  const rr = avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : 0;
  const noSl = trades.filter((t) => !t.stopLoss).length;
  const unclosed = trades.filter((t) => !t.exit).length;
  const body = [
    `You have ${trades.length} trades recorded (${withPnl.length} closed with P&L). Win rate: ${winRate.toFixed(1)}%. Total P&L: ${total >= 0 ? "+" : ""}${fmt(total, 0)}.`,
    `Average win: ${fmt(avgWin, 0)} | Average loss: ${fmt(avgLoss, 0)} → Average RR: 1:${rr.toFixed(2)}. ${rr < 1.5 ? "Your average RR is below 1:1.5 — even a good win rate will struggle here. Focus on better targets or tighter (technical) stop-losses." : "Your RR is healthy. Protect it by not widening stop-losses after entry."}`,
    noSl > 0 ? `⚠ ${noSl} trade(s) have no stop-loss recorded. Trading without a stop-loss is the #1 account killer — make it a hard rule.` : "Good: every trade has a stop-loss recorded.",
    unclosed > 0 ? `${unclosed} trade(s) are still open (no exit recorded). Update them when closed so statistics stay accurate.` : "",
    "Most common lesson to check: compare your 'mistakes' field across losing trades. If the same mistake appears 3+ times, fix that one behaviour before adding new strategies.",
  ].filter(Boolean);
  return {
    title: "Journal Review — Your Patterns",
    body,
    hindi: `विन रेट ${winRate.toFixed(0)}%, कुल P&L ${total >= 0 ? "+" : ""}${fmt(total, 0)}। औसत RR 1:${rr.toFixed(2)}। सबसे बड़ी गलती दोहराना बंद करें।`,
    tips: ["Review the journal weekly", "Fix one recurring mistake at a time"],
    disclaimer: DISCLAIMER,
  };
}
