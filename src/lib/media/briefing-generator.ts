/**
 * NUR FINANCE — SOVEREIGN MARKET BRIEFING GENERATOR
 *
 * Generates institutional morning & evening market briefing scripts
 * tailored to 7 sovereign linguistic desks:
 * 🇬🇧/🇺🇸 EN | 🇩🇪 DE | 🇯🇵 JA | 🇨🇳 ZH | 🇦🇪/🇸🇦 AR | 🇪🇸/🇲🇽 ES | 🇹🇷 TR
 *
 * Implements the lean Audio-First Briefing Architecture (Perplexity/NotebookLM model):
 * $0 marginal cost, neural edge TTS compatible, structured for word-boundary syncing.
 */

import { RegionId, RegionalDeskConfig, getRegionalDesk } from "@/lib/market/regional-desks";

export interface BriefingScript {
  region: RegionId;
  headline: string;
  transcript: string;
  targetLanguageCode: string;
  suggestedDurationSeconds: number;
}

/**
 * Generates an institutional script in the desk's native language
 * using real macro & market metrics from the sovereign desk.
 */
export function generateBriefingScript(
  regionId: RegionId,
  edition: "MORNING" | "CLOSING" = "MORNING"
): BriefingScript {
  const desk = getRegionalDesk(regionId);
  const isMorning = edition === "MORNING";

  const topIndex = desk.benchmarkIndices[0];
  const topAsset = desk.topSovereignAssets[0];
  const cb = desk.centralBank;
  const yield10Y = desk.sovereign10YYieldPct;
  const fx = desk.currencyPair;

  switch (regionId) {
    case "tr": {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "pozitif" : "satıcılı";
      const headline = isMorning
        ? `NUR Finance Sabah Bülteni: BIST 100 ve TCMB Para Politikası Görünümü`
        : `NUR Finance Kapanış Özeti: Borsa İstanbul ve Döviz Piyasaları`;
      const transcript =
        `Günaydın, NUR Finance kurumsal piyasa brifingine hoş geldiniz. ` +
        `Borsa İstanbul ${topIndex.name} endeksi yüzde ${Math.abs(topIndex.change24hPct).toFixed(2)} ${direction} bir seyirle ${topIndex.value.toFixed(0)} puanda işlem görüyor. ` +
        `Türkiye Cumhuriyet Merkez Bankası politika faizi yüzde ${cb.policyRatePct.toFixed(2)} seviyesinde, yıllık enflasyon yüzde ${cb.inflationRatePct.toFixed(2)} olarak takip ediliyor. ` +
        `Gösterge 10 yıllık tahvil getirisi yüzde ${yield10Y.toFixed(2)} bandında konsolide olurken, ` +
        `${fx.symbol} kuru ${fx.rateAgainstUsd.toFixed(2)} lira seviyesinde seyrediyor. ` +
        `Öne çıkan şirketlerde ${topAsset.name}, ${topAsset.price.toFixed(2)} lira fiyattan yüzde ${topAsset.changePct.toFixed(2)} değişim gösterdi. ` +
        `Disiplinli portföy yönetimi ve rasyonel işlemler dileriz.`;
      return { region: "tr", headline, transcript, targetLanguageCode: "tr-TR", suggestedDurationSeconds: 40 };
    }

    case "de": {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "positiv" : "im Minus";
      const headline = isMorning
        ? `NUR Finance Morgenbriefing: DAX 40 und EZB Zinsausblick`
        : `NUR Finance Marktbericht: Europäische Märkte und Bunds`;
      const transcript =
        `Guten Morgen zur institutionellen Marktübersicht von NUR Finance. ` +
        `Der Leitindex ${topIndex.name} notiert mit einem Vorzeichen von ${topIndex.change24hPct.toFixed(2)} Prozent bei ${topIndex.value.toFixed(1)} Punkten ${direction}. ` +
        `Die Europäische Zentralbank hält den Leitzins aktuell bei ${cb.policyRatePct.toFixed(2)} Prozent, bei einer gemeldeten Inflationsrate von ${cb.inflationRatePct.toFixed(2)} Prozent. ` +
        `Die Rendite der zehnjährigen deutschen Bundesanleihe liegt bei ${yield10Y.toFixed(2)} Prozent, während das Währungspaar ${fx.symbol} bei ${fx.rateAgainstUsd.toFixed(4)} gehandelt wird. ` +
        `Im Unternehmenssektor bewegt sich ${topAsset.name} mit ${topAsset.changePct.toFixed(2)} Prozent bei ${topAsset.price.toFixed(2)} Euro. ` +
        `Wir wünschen einen erfolgreichen Handelstag.`;
      return { region: "de", headline, transcript, targetLanguageCode: "de-DE", suggestedDurationSeconds: 42 };
    }

    case "ja": {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "上昇" : "反落";
      const headline = isMorning
        ? `NUR Finance 東京市場モーニング・ブリーフィング：日経平均と日銀政策`
        : `NUR Finance 東京市場クロージング：主要銘柄と為替動向`;
      const transcript =
        `おはようございます。NUR Financeのマーケット・ブリーフィングです。` +
        `本日の東京株式市場において、${topIndex.name}は前日比${topIndex.change24hPct.toFixed(2)}パーセント${direction}の${topIndex.value.toFixed(1)}円で推移しています。` +
        `日本銀行の政策金利は${cb.policyRatePct.toFixed(2)}パーセント、CPIインフレ率は${cb.inflationRatePct.toFixed(2)}パーセントです。` +
        `新発10年国債利回りは${yield10Y.toFixed(2)}パーセント近辺で安定しており、為替レート${fx.symbol}は${fx.rateAgainstUsd.toFixed(2)}円となっています。` +
        `個別銘柄では、${topAsset.name}が${topAsset.changePct.toFixed(2)}パーセントの変動を見せています。` +
        `安全で規律あるトレードを。`;
      return { region: "ja", headline, transcript, targetLanguageCode: "ja-JP", suggestedDurationSeconds: 38 };
    }

    case "zh": {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "上涨" : "下行";
      const headline = isMorning
        ? `NUR Finance 晨间市场快报：沪深300指数与央行货币政策展望`
        : `NUR Finance 市场收盘观察：大中华区股指与外汇表现`;
      const transcript =
        `早上好，欢迎收听 NUR Finance 机构晨间简报。` +
        `今日${topIndex.name}呈现${direction}态势，涨跌幅为${topIndex.change24hPct.toFixed(2)}%，报收${topIndex.value.toFixed(1)}点。` +
        `中国人民银行政策利率维持在${cb.policyRatePct.toFixed(2)}%，通胀率维持在${cb.inflationRatePct.toFixed(2)}%区间。` +
        `十年前期国债收益率为${yield10Y.toFixed(2)}%，汇率${fx.symbol}报${fx.rateAgainstUsd.toFixed(4)}。` +
        `核心龙头方面，${topAsset.name}变动${topAsset.changePct.toFixed(2)}%，报${topAsset.price.toFixed(2)}${topAsset.currency}。` +
        `祝您交易顺利。`;
      return { region: "zh", headline, transcript, targetLanguageCode: "zh-CN", suggestedDurationSeconds: 36 };
    }

    case "ar": {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "صعوداً" : "تراجعاً";
      const headline = isMorning
        ? `موجز أسواق المال من NUR Finance: مؤشرات تداول وسعر الفائدة السيادي`
        : `التقرير الختامي للأسواق الخليجية والعالمية`;
      const transcript =
        `صباح الخير، مرحباً بكم في موجز أسواق المال المؤسسي من NUR Finance. ` +
        `سجل مؤشر ${topIndex.name} تحركاً بنسبة ${topIndex.change24hPct.toFixed(2)} بالمئة ${direction} ليصل إلى ${topIndex.value.toFixed(1)} نقطة. ` +
        `يستقر معدل الفائدة لدى البنك المركزي عند ${cb.policyRatePct.toFixed(2)} بالمئة، مع معدل تضخم يبلغ ${cb.inflationRatePct.toFixed(2)} بالمئة. ` +
        `وعائد السندات السيادية لأجل عشر سنوات عند ${yield10Y.toFixed(2)} بالمئة، بينما يستقر زوج العملة ${fx.symbol} عند ${fx.rateAgainstUsd.toFixed(2)}. ` +
        `نتمنى لكم تداولاً منضبطاً وناجحاً.`;
      return { region: "ar", headline, transcript, targetLanguageCode: "ar-SA", suggestedDurationSeconds: 40 };
    }

    case "es": {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "en terreno positivo" : "en terreno negativo";
      const headline = isMorning
        ? `NUR Finance Apertura de Mercados: IBEX 35 y Panorama Macroeconómico`
        : `NUR Finance Cierre de Mercados: Deuda Soberana y Renta Variable`;
      const transcript =
        `Buenos días, bienvenidos al informe institucional de mercados de NUR Finance. ` +
        `El índice ${topIndex.name} cotiza ${direction} con una variación del ${topIndex.change24hPct.toFixed(2)} por ciento, situándose en los ${topIndex.value.toFixed(1)} puntos. ` +
        `El tipo de interés oficial de referencia se ubica en el ${cb.policyRatePct.toFixed(2)} por ciento, con una inflación interanual del ${cb.inflationRatePct.toFixed(2)} por ciento. ` +
        `El rendimiento del bono soberano a diez años se sitúa en el ${yield10Y.toFixed(2)} por ciento, y el cruce ${fx.symbol} cotiza en ${fx.rateAgainstUsd.toFixed(4)}. ` +
        `En renta variable corporativa, ${topAsset.name} registra un movimiento del ${topAsset.changePct.toFixed(2)} por ciento a ${topAsset.price.toFixed(2)} euros. ` +
        `Les deseamos una jornada de inversión prudente y disciplinada.`;
      return { region: "es", headline, transcript, targetLanguageCode: "es-ES", suggestedDurationSeconds: 42 };
    }

    case "en":
    default: {
      const direction = (topIndex?.change24hPct ?? 0) >= 0 ? "in positive territory" : "trading lower";
      const headline = isMorning
        ? `NUR Finance Global Macro Briefing: S&P 500, Yields & Central Bank Stance`
        : `NUR Finance Market Wrap: Wall Street Close & Sovereign Fixed Income`;
      const transcript =
        `Good morning and welcome to the NUR Finance institutional market briefing. ` +
        `The benchmark ${topIndex.name} is ${direction}, moving ${topIndex.change24hPct.toFixed(2)} percent at ${topIndex.value.toFixed(1)} points. ` +
        `The Federal Reserve policy rate stands at ${cb.policyRatePct.toFixed(2)} percent against a CPI inflation print of ${cb.inflationRatePct.toFixed(2)} percent. ` +
        `The benchmark 10-Year Treasury yield is hovering at ${yield10Y.toFixed(2)} percent, with the ${fx.symbol} tracking at ${fx.rateAgainstUsd.toFixed(2)}. ` +
        `Among key market drivers, ${topAsset.name} shifted ${topAsset.changePct.toFixed(2)} percent to trade at ${topAsset.price.toFixed(2)} dollars. ` +
        `Maintain strict risk allocation and trade with positive expected value.`;
      return { region: "en", headline, transcript, targetLanguageCode: "en-US", suggestedDurationSeconds: 40 };
    }
  }
}

/**
 * Enhanced AI Briefing Generator using OpenRouter LLM gateway when configured.
 * Safely falls back to deterministic institutional template on timeout or absence.
 */
export async function generateBriefingWithAiEnhancement(
  regionId: RegionId,
  edition: "MORNING" | "CLOSING" = "MORNING"
): Promise<BriefingScript> {
  const baseScript = generateBriefingScript(regionId, edition);

  try {
    const { chatWithFallback, hasConfiguredAiProvider } = await import("@/lib/ai/openrouter");
    const { hasConfiguredGemini, generateGeminiContent } = await import("@/lib/ai/gemini");

    const desk = getRegionalDesk(regionId);

    const prompt = `You are an elite Bloomberg/Reuters broadcast anchor for NUR Finance TV.
Transform the following raw market data into an elegant, natural-sounding, 40-second oral briefing script in ${desk.language}.
Do NOT use markdown headers, bullet points, brackets or stage directions. Output ONLY spoken prose.
Start with a localized greeting and end with positive-expected-value trading advice.

Raw Data:
- Benchmark: ${desk.benchmarkIndices.map((i) => `${i.name}: ${i.value} (${i.change24hPct >= 0 ? "+" : ""}${i.change24hPct}%)`).join(", ")}
- Central Bank (${desk.centralBank.acronym}): Policy Rate ${desk.centralBank.policyRatePct}%, CPI Inflation ${desk.centralBank.inflationRatePct}%, Stance: ${desk.centralBank.policyStance}
- Sovereign 10Y Yield: ${desk.sovereign10YYieldPct}%
- FX: ${desk.currencyPair.symbol} at ${desk.currencyPair.rateAgainstUsd}
- Top Movers: ${desk.topSovereignAssets.map((a) => `${a.name}: ${a.price} ${a.currency} (${a.changePct >= 0 ? "+" : ""}${a.changePct}%)`).join(", ")}`;

    // 1. Prefer direct Google Generative AI (Gemini 2.0 Flash) when configured
    if (hasConfiguredGemini()) {
      const geminiRes = await generateGeminiContent(prompt, {
        model: "gemini-2.0-flash",
        systemInstruction: "You write crisp, broadcast-ready institutional financial television scripts.",
        temperature: 0.3,
        maxOutputTokens: 300,
      });
      if (geminiRes?.text && geminiRes.text.trim().length > 60 && !geminiRes.isMock) {
        return {
          ...baseScript,
          transcript: geminiRes.text.trim(),
        };
      }
    }

    // 2. Fallback to OpenRouter multi-model gateway
    if (hasConfiguredAiProvider()) {
      const res = await chatWithFallback(
        [
          { role: "system", content: "You write crisp, broadcast-ready institutional financial television scripts." },
          { role: "user", content: prompt },
        ],
        {
          temperature: 0.3,
          maxTokens: 250,
        }
      );

      if (res?.content && res.content.trim().length > 60) {
        return {
          ...baseScript,
          transcript: res.content.trim(),
        };
      }
    }
  } catch {
    // Graceful fallback to baseline
  }

  return baseScript;
}


