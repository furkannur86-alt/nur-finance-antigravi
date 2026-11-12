"use client";

import { KeylessPulseStrip } from "@/components/market/KeylessPulseStrip";
import { NurQuantResearchCard } from "@/components/quant/NurQuantResearchCard";

import { useState } from "react";
import Link from "next/link";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import VoiceQuantConcierge from "@/components/ai/VoiceQuantConcierge";
import KeyboardShortcutsModal from "@/components/layout/KeyboardShortcutsModal";
import EagleCrest from "@/components/ui/EagleCrest";
import { cyberSound } from "@/lib/audio/sound-synth";
import { useLocale } from "@/lib/i18n/useLocale";
import type { Locale } from "@/lib/i18n/translations";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";
import { TIER_CATALOG, PRICING_EXPERIMENT_FLAGS } from "@/lib/config/tierCatalog";

const SOVEREIGN_LANGUAGES: Array<{ code: Locale; label: string; flag: string }> = [
  { code: "en", label: "EN", flag: "🌍" },
  { code: "tr", label: "TR", flag: "🇹🇷" },
  { code: "de", label: "DE", flag: "🇩🇪" },
  { code: "ar", label: "AR", flag: "🇦🇪" },
  { code: "ja", label: "JA", flag: "🇯🇵" },
  { code: "zh", label: "ZH", flag: "🇨🇳" },
  { code: "es", label: "ES", flag: "🇪🇸" },
];

const LANDING_COPY: Record<
  string,
  {
    subtitle: string;
    badge: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDesc: string;
    ctaEarth: string;
    ctaFree: string;
    ctaDownload: string;
    heroFoot: string;
    navFree: string;
    navPro: string;
    navBriefing: string;
  }
> = {
  en: {
    subtitle: "GLOBAL FINANCIAL INTELLIGENCE & QUANT TERMINAL",
    badge: "Institutional Markets & Geopolitics • Browser & Desktop",
    heroTitle1: "Global Financial Intelligence Terminal.",
    heroTitle2: "Zero Setup. Decision Intelligence.",
    heroDesc:
      "Real-time equities, crypto, FX, and macro sovereign desks across 7 regions, backed by 4-agent adversarial AI research, 3D Earth chokepoint radar, and daily neural market briefings.",
    ctaEarth: "🌍 Open NUR Earth 3D",
    ctaFree: "🚀 Launch Free Terminal",
    ctaDownload: "💻 Desktop App (.exe / .dmg)",
    heroFoot: "No credit card required • Zero install needed • 1-click sovereign market data",
    navFree: "Launch Free",
    navPro: "Pro Terminal",
    navBriefing: "Media & Shorts",
  },
  tr: {
    subtitle: "KÜRESEL FİNANS İSTİHBARATI & QUANT TERMİNALİ",
    badge: "Bloomberg & Reuters Kalitesinde Piyasalar • Tarayıcınızda ve Bilgisayarınızda",
    heroTitle1: "Dünyanın En Güçlü Finans Terminali.",
    heroTitle2: "Sıfır Kurulumla Anında Başlayın.",
    heroDesc:
      "7 egemen bölgede hisse, kripto, döviz ve makro masalar; 4-ajanlı yapay zeka münazara konseyi, 3D Dünya boğazlar radarı ve günlük sesli piyasa brifingleri tek ekranda.",
    ctaEarth: "🌍 NUR Earth 3D Haritayı Aç",
    ctaFree: "🚀 Ücretsiz Terminali Aç",
    ctaDownload: "💻 Masaüstü Uygulaması (.exe / .dmg)",
    heroFoot: "Kredi kartı gerekmez • İndirme zorunluluğu yoktur • 1 tıkla canlı borsa verisi",
    navFree: "Ücretsiz Aç",
    navPro: "Pro Terminal",
    navBriefing: "Sesli Brifing",
  },
  de: {
    subtitle: "GLOBALE FINANZINTELLIGENZ & QUANT-TERMINAL",
    badge: "Institutionelle Märkte & Geopolitik • Browser & Desktop",
    heroTitle1: "Globales Finanzintelligenz-Terminal.",
    heroTitle2: "Sofort Startklar. Ohne Installation.",
    heroDesc:
      "DAX, globale Aktien, Krypto, Devisen und Makrodaten über 7 souveräne Regionen mit 4-Agenten-KI-Debatte, 3D-Geo-Radar und täglichen Audio-Briefings.",
    ctaEarth: "🌍 NUR Earth 3D öffnen",
    ctaFree: "🚀 Kostenlos starten",
    ctaDownload: "💻 Desktop-App (.exe / .dmg)",
    heroFoot: "Keine Kreditkarte erforderlich • Sofort im Browser • 1-Klick-Marktdaten",
    navFree: "Kostenlos",
    navPro: "Pro Terminal",
    navBriefing: "Audio-Briefings",
  },
  ar: {
    subtitle: "محطة الذكاء المالي العالمي والتحليل الكمي",
    badge: "أسواق مؤسسية وجيوسياسية • المتصفح وسطح المكتب",
    heroTitle1: "أقوى محطة للذكاء المالي العالمي.",
    heroTitle2: "بدون تثبيت. انطلاق فوري.",
    heroDesc:
      "الأسهم والعملات والذهب والعملات الرقمية عبر 7 مكاتب سيادية مع مجلس ذكاء اصطناعي رباعي وموجزات صوتية يومية ورادار جغرافي ثلاثي الأبعاد.",
    ctaEarth: "🌍 افتح خريطة NUR Earth 3D",
    ctaFree: "🚀 افتح المحطة مجاناً",
    ctaDownload: "💻 تطبيق سطح المكتب",
    heroFoot: "بدون بطاقة ائتمان • تشغيل فوري • بيانات الأسواق بنقرة واحدة",
    navFree: "نسخة مجانية",
    navPro: "محطة برو",
    navBriefing: "الموجز الصوتي",
  },
  ja: {
    subtitle: "グローバル金融インテリジェンス＆クオンツ端末",
    badge: "機関投資家向けマーケット＆地政学 • ブラウザ＆デスクトップ",
    heroTitle1: "世界標準の金融インテリジェンス端末。",
    heroTitle2: "インストール不要。即座に分析開始。",
    heroDesc:
      "日経・米国株・FX・暗号資産を7地域デスクで網羅。4エージェントAI投資委員会、3D地球レーダー、毎朝の音声マーケットブリーフィングを統合。",
    ctaEarth: "🌍 NUR Earth 3D を開く",
    ctaFree: "🚀 無料ターミナルを起動",
    ctaDownload: "💻 デスクトップ版 (.exe / .dmg)",
    heroFoot: "クレジットカード不要 • インストール不要 • ワンクリックでリアルタイム市場データ",
    navFree: "無料版を起動",
    navPro: "Pro 端末",
    navBriefing: "音声ブリーフィング",
  },
  zh: {
    subtitle: "全球金融情报与量化分析终端",
    badge: "机构级市场与地缘雷达 • 浏览器与桌面端",
    heroTitle1: "全球金融情报与量化终端。",
    heroTitle2: "零配置，即刻启动。",
    heroDesc:
      "覆盖7大主权市场与全球资产，集成了4智能体对抗投研委员会、3D地球咽喉要道雷达与每日神经网络语音财经简报。",
    ctaEarth: "🌍 打开 NUR Earth 3D",
    ctaFree: "🚀 启动免费终端",
    ctaDownload: "💻 桌面客户端 (.exe / .dmg)",
    heroFoot: "无需信用卡 • 无需下载安装 • 一键接入全球实时行情",
    navFree: "免费启动",
    navPro: "专业终端",
    navBriefing: "语音简报",
  },
  es: {
    subtitle: "INTELIGENCIA FINANCIERA GLOBAL Y TERMINAL CUANTITATIVA",
    badge: "Mercados Institucionales y Geopolítica • Web y Escritorio",
    heroTitle1: "Terminal Global de Inteligencia Financiera.",
    heroTitle2: "Cero Instalación. Ejecución Inmediata.",
    heroDesc:
      "Acciones globales, divisas, cripto y mesas soberanas en 7 regiones con comité de IA de 4 agentes, radar geopolítico 3D y resúmenes diarios por voz.",
    ctaEarth: "🌍 Abrir NUR Earth 3D",
    ctaFree: "🚀 Abrir Terminal Gratis",
    ctaDownload: "💻 App de Escritorio (.exe / .dmg)",
    heroFoot: "Sin tarjeta de crédito • Sin descargas • Datos en tiempo real en 1 clic",
    navFree: "Abrir Gratis",
    navPro: "Terminal Pro",
    navBriefing: "Resúmenes Audio",
  },
};

export default function LandingPage() {
  const { locale, setLocale, isRTL } = useLocale();
  const copy = LANDING_COPY[locale] || LANDING_COPY.en;

  const [activeTab, setActiveTab] = useState<"terminal" | "tv" | "ai" | "tools" | "earth3d">("earth3d");
  const [activeMarketCategory, setActiveMarketCategory] = useState<"turkey" | "us" | "crypto" | "commodities">("us");
  const [selectedStock, setSelectedStock] = useState<string>("NVDA");
  const [aiQuery, setAiQuery] = useState<string>("Why is global tech & sovereign capital rotating today?");
  const [aiAnswer, setAiAnswer] = useState<string>(
    "US 10Y Treasury yields stabilizing alongside strong institutional AI compute flows continue supporting NASDAQ and global defense equities."
  );

  const handleAiQuestion = (question: string, answer: string) => {
    cyberSound.playClick();
    setAiQuery(question);
    setAiAnswer(answer);
  };

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-dvh overflow-x-hidden bg-[#07090e] text-[#e8eaf0] font-sans selection:bg-[#00c896]/30 selection:text-[#00c896] relative"
    >
      <div className="min-h-dvh flex flex-col">
      {/* 1. Compact Compliance Line */}
      <ComplianceBanner compact={true} defaultDismissed={true} />

      {/* 2. Real-time Market Ticker */}
      <Quantum2126Ticker />

      {/* 3. Voice Concierge & Shortcuts */}
      <VoiceQuantConcierge />
      <KeyboardShortcutsModal />

      {/* 4. Global Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#07090e]/95 backdrop-blur-md border-b border-[#181d2a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo & Slogan */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <EagleCrest size={34} />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-wider text-lg text-white">NUR FINANCE</span>
                <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-[#00c896]/15 text-[#00c896] border border-[#00c896]/30">
                  TERMINAL
                </span>
              </div>
              <span className="text-[10px] tracking-wider text-[#7a8090]">{copy.subtitle}</span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-[#8e97a8]">
            <Link href="/terminal?view=geopolitics" className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
              </span>
              <span>🌍 NUR Earth 3D</span>
            </Link>
            <Link href="/terminal?view=briefing" className="hover:text-emerald-300 transition-colors">
              🎙️ {copy.navBriefing}
            </Link>
            <Link href="/media" className="hover:text-amber-300 transition-colors">
              📺 Media
            </Link>
            <Link href="/reports" className="hover:text-amber-300 transition-colors">
              📥 Daily PDF Reports
            </Link>
            <Link href="/tools" className="hover:text-emerald-300 transition-colors">
              🧮 Free Tools
            </Link>
            <Link href="/cyber-defense" className="hover:text-cyan-300 transition-colors">
              🛡️ Cyber Defense
            </Link>
            <Link href="/enterprise" className="hover:text-white transition-colors">Enterprise</Link>
            <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
          </nav>

          {/* 7-Region Language Switcher + Action CTAs */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden sm:flex items-center bg-[#0f131f] border border-white/10 rounded-lg p-0.5"
              aria-label="Global Language Selector"
            >
              {SOVEREIGN_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    cyberSound.playClick();
                    setLocale(lang.code);
                  }}
                  className={`px-1.5 py-1 rounded text-[10px] font-mono font-bold transition-all ${
                    locale === lang.code
                      ? "bg-[#00c896] text-black"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <Link
              href="/terminal"
              onClick={() => cyberSound.playClick()}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00c896] hover:bg-[#00b084] text-black shadow-md hover:scale-105 transition-all"
            >
              {copy.navFree}
            </Link>

            <Link
              href="/pricing"
              onClick={() => cyberSound.playClick()}
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#141926] hover:bg-[#1e2538] text-[#00d4ff] border border-[#00d4ff]/30 transition-all hover:scale-105"
            >
              <span>{copy.navPro}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 5. HERO SECTION (English-First + 7-Language Instant Localization) */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 max-w-7xl mx-auto text-center">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-[#00d4ff]/10 via-[#00c896]/10 to-[#f5a623]/5 blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#10141e] border border-[#1e2538] text-xs font-medium text-[#00c896]">
            <span className="w-2 h-2 rounded-full bg-[#00c896] animate-pulse" />
            <span>{copy.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
            {copy.heroTitle1}{" "}
            <span className="bg-gradient-to-r from-[#00d4ff] via-[#00c896] to-[#f5a623] bg-clip-text text-transparent block mt-2">
              {copy.heroTitle2}
            </span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-[#9aa2b1] max-w-2xl mx-auto leading-relaxed">
            {copy.heroDesc}
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
            <Link
              href="/terminal?view=geopolitics"
              onClick={() => cyberSound.playClick()}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-base font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              <span>{copy.ctaEarth}</span>
            </Link>

            <Link
              href="/terminal"
              onClick={() => cyberSound.playClick()}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-base font-bold bg-[#00c896] hover:bg-[#00b084] text-black shadow-[0_0_25px_rgba(0,200,150,0.35)] hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <span>{copy.ctaFree}</span>
            </Link>

            <Link
              href="/earth"
              onClick={() => cyberSound.playClick()}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-base font-bold bg-[#141926] hover:bg-[#1e2436] text-white border border-[#2a344a] hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <span>{copy.ctaDownload}</span>
            </Link>
          </div>

          <p className="text-xs text-[#6b7280]">{copy.heroFoot}</p>
        </div>

        <KeylessPulseStrip locale={locale} />
        <NurQuantResearchCard locale={locale} />

        {/* 6. İNTERAKTİF ÜRÜN ÖNİZLEMESİ (NE İŞE YARADIĞINI GÖZLE GÖRÜLEBİLİR KILAN VİTRİN) */}
        <div className="mt-12 max-w-5xl mx-auto bg-[#0b0e17] border border-[#1b2234] rounded-2xl shadow-2xl overflow-hidden text-left">
          {/* Sekme Butonları */}
          <div className="flex items-center justify-between border-b border-[#181d2a] bg-[#080b12] px-4 py-2 overflow-x-auto text-xs font-semibold">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => { cyberSound.playClick(); setActiveTab("earth3d"); }}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === "earth3d" ? "bg-cyan-400 text-black font-bold shadow-md shadow-cyan-500/20" : "text-[#8e97a8] hover:text-white"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>🌍 1. NUR Earth 3D & Boğazlar</span>
              </button>
              <button
                onClick={() => { cyberSound.playClick(); setActiveTab("terminal"); }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "terminal" ? "bg-[#00c896] text-black font-bold" : "text-[#8e97a8] hover:text-white"
                }`}
              >
                📊 2. Canlı Borsa Terminali
              </button>
              <button
                onClick={() => { cyberSound.playClick(); setActiveTab("ai"); }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "ai" ? "bg-[#00d4ff] text-black font-bold" : "text-[#8e97a8] hover:text-white"
                }`}
              >
                🤖 3. Yapay Zeka Finans Asistanı
              </button>
              <button
                onClick={() => { cyberSound.playClick(); setActiveTab("tv"); }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "tv" ? "bg-[#f5a623] text-black font-bold" : "text-[#8e97a8] hover:text-white"
                }`}
              >
                {locale === "tr" ? "🎬 4. Medya & Shorts Stüdyosu" : "🎬 4. Media & Shorts Studio"}
              </button>
              <button
                onClick={() => { cyberSound.playClick(); setActiveTab("tools"); }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "tools" ? "bg-[#a78bfa] text-black font-bold" : "text-[#8e97a8] hover:text-white"
                }`}
              >
                {locale === "tr" ? "🧮 5. Ücretsiz Vergi & Siber Kalkan" : "🧮 5. Free Tax & RetailShield"}
              </button>
            </div>

            <Link href="/terminal/pro?view=geopolitics" className="text-xs text-cyan-400 hover:underline font-bold shrink-0 hidden sm:block">
              NUR Earth 3D Tam Ekran Aç →
            </Link>
          </div>

          {/* Sekme 0: NUR Earth 3D & Jeopolitik Boğazlar Vitrini */}
          {activeTab === "earth3d" && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-white font-mono">NUR Earth 3D Jeofinansal Radar</h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        CANLI UYDU & AIS
                      </span>
                    </div>
                    <p className="text-xs text-[#7a8090]">
                      CFR Global Conflict Tracker • NTI/IAEA Nükleer Tesisler • Kpler Boğazlar Ham Petrol Trafiği
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-cyan-400">20.5 Mbpd</span>
                    <span className="text-xs font-bold text-amber-400 block">Hürmüz Ham Petrol Akışı</span>
                  </div>
                </div>

                {/* 3D Görsel Kartlar Temsili */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#07090e] p-3 rounded-xl border border-cyan-500/30">
                    <div className="text-[10px] text-cyan-400 font-mono font-bold flex items-center justify-between">
                      <span>⚓ BOĞAZLAR AIS</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                    </div>
                    <div className="text-sm font-bold text-white mt-1">Hürmüz & Babülmendep</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">384 Tanker Seyirde • %62 Ümit Burnu Sapması</div>
                  </div>

                  <div className="bg-[#07090e] p-3 rounded-xl border border-red-500/30">
                    <div className="text-[10px] text-red-400 font-mono font-bold flex items-center justify-between">
                      <span>☢️ NÜKLEER (IAEA)</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                    </div>
                    <div className="text-sm font-bold text-white mt-1">Natanz & Zaporijya</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">%60+ HEU Zenginleştirme • DEFCON 2</div>
                  </div>

                  <div className="bg-[#07090e] p-3 rounded-xl border border-amber-500/30">
                    <div className="text-[10px] text-amber-400 font-mono font-bold flex items-center justify-between">
                      <span>🛡️ PORTFÖY HEDGE</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    </div>
                    <div className="text-sm font-bold text-white mt-1">Brent & Altın & FRO</div>
                    <div className="text-[10px] text-emerald-400 mt-0.5">+4.2% Şok Hedging Koruması</div>
                  </div>
                </div>

                <div className="p-3 bg-cyan-950/20 border border-cyan-500/20 rounded-xl text-xs text-cyan-200/90 font-mono flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="text-base">🌐</span>
                    Sentinel-1 SAR Radar, Kpler Tanker Akışları ve TeleGeography Okyanus Altı Kabloları Tek Ekranda.
                  </span>
                  <Link href="/terminal/pro?view=geopolitics" className="font-bold underline text-white hover:text-cyan-300">
                    3D Haritayı Aç →
                  </Link>
                </div>
              </div>

              <div className="bg-[#0e121c] p-5 rounded-xl border border-cyan-500/30 space-y-3">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">NE SAĞLAR?</span>
                <h4 className="text-base font-bold text-white">Savaş, Nükleer & Petrol Risk Kalkanı</h4>
                <p className="text-xs text-[#8e97a8] leading-relaxed">
                  Geleneksel terminaller haritayı haberden ayırır. NUR Earth 3D, Hürmüz veya Süveyş'teki bir tankerin durmasını doğrudan Brent Petrol ve Altın koruma senaryolarına ve portföy risk analizine çevirir.
                </p>
                <ul className="text-xs text-[#9aa2b1] space-y-1.5 pt-2">
                  <li>✓ 6 Stratejik boğazda canlı AIS tanker ve ham petrol hacmi</li>
                  <li>✓ 8 Küresel nükleer merkez ve IAEA denetim statüsü</li>
                  <li>✓ Tek tıkla otomatik portföy hedge hesaplayıcı</li>
                </ul>
                <Link
                  href="/terminal/pro?view=geopolitics"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-cyan-500/25"
                >
                  3D Haritayı Başlat (F5)
                </Link>
              </div>
            </div>
          )}

          {/* Sekme 1: Canlı Borsa Terminali Vitrini */}
          {activeTab === "terminal" && (() => {
            const STOCK_SHOWCASE: Record<string, { name: string; sub: string; price: string; delta: string; stat: string; bars: Array<{ h: number; pos: boolean }> }> = {
              THYAO: {
                name: "Türk Hava Yolları (THYAO)",
                sub: "BIST 100 • Yıldız Pazar • Havacılık",
                price: "Live in Terminal",
                delta: "BIST Feed",
                stat: "Terminalde Canlı Veri + 30 Quant İndikatör",
                bars: [{ h: 30, pos: true }, { h: 45, pos: true }, { h: 40, pos: false }, { h: 60, pos: true }, { h: 75, pos: true }, { h: 70, pos: false }, { h: 85, pos: true }, { h: 90, pos: true }, { h: 100, pos: true }],
              },
              ASELS: {
                name: "ASELSAN Elektronik (ASELS)",
                sub: "BIST 100 • Savunma & Havacılık",
                price: "Live in Terminal",
                delta: "BIST Feed",
                stat: "Terminalde Canlı Veri + Jeopolitik Korelasyon",
                bars: [{ h: 25, pos: true }, { h: 35, pos: true }, { h: 52, pos: true }, { h: 48, pos: false }, { h: 64, pos: true }, { h: 78, pos: true }, { h: 82, pos: true }, { h: 76, pos: false }, { h: 92, pos: true }],
              },
              EREGL: {
                name: "Ereğli Demir Çelik (EREGL)",
                sub: "BIST 100 • Endüstriyel Metaller",
                price: "Live in Terminal",
                delta: "BIST Feed",
                stat: "Terminalde Canlı Veri + Emtia Beta Matrisi",
                bars: [{ h: 55, pos: false }, { h: 48, pos: false }, { h: 52, pos: true }, { h: 58, pos: true }, { h: 50, pos: false }, { h: 62, pos: true }, { h: 68, pos: true }, { h: 72, pos: true }, { h: 78, pos: true }],
              },
              BTC: {
                name: "Bitcoin Spot (BTC / USD)",
                sub: "Keyless Binance / CoinCap • 24/7 Spot",
                price: "Live in Terminal",
                delta: "Keyless Real-Time",
                stat: "Anlık Spot Akış + GARCH Volatilite Kümesi",
                bars: [{ h: 42, pos: true }, { h: 55, pos: true }, { h: 49, pos: false }, { h: 68, pos: true }, { h: 74, pos: true }, { h: 88, pos: true }, { h: 80, pos: false }, { h: 94, pos: true }, { h: 98, pos: true }],
              },
              NVDA: {
                name: "NVIDIA Corporation (NVDA)",
                sub: "NASDAQ • Semiconductors & AI Compute",
                price: "Live in Terminal",
                delta: "Yahoo Chart v8 / BYOK",
                stat: "Web Worker RSI / EMA / Bollinger + Options Skew",
                bars: [{ h: 38, pos: true }, { h: 52, pos: true }, { h: 64, pos: true }, { h: 58, pos: false }, { h: 72, pos: true }, { h: 84, pos: true }, { h: 79, pos: false }, { h: 91, pos: true }, { h: 96, pos: true }],
              },
            };
            const item = STOCK_SHOWCASE[selectedStock] || STOCK_SHOWCASE.NVDA;
            return (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">{item.name}</h3>
                    <p className="text-xs text-[#7a8090]">{item.sub}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-[#00c896]">{item.price}</span>
                    <span className="text-xs font-bold text-[#00c896] block">{item.delta}</span>
                  </div>
                </div>

                {/* Görsel Mum Grafiği Temsili */}
                <div className="h-44 bg-[#07090e] rounded-xl border border-[#161a26] p-4 flex flex-col justify-between">
                  <div className="flex justify-between text-[11px] text-[#6b7280]">
                    <span>TERMINAL PREVIEW ({selectedStock})</span>
                    <span className="text-[#00c896]">{item.stat}</span>
                  </div>
                  <div className="flex items-end justify-between h-28 gap-2">
                    {item.bars.map((bar, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                        <div
                          className={`w-full rounded-t transition-all ${bar.pos ? "bg-[#00c896]" : "bg-[#ff4d6a]"}`}
                          style={{ height: `${bar.h}%` }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-[#6b7280]">
                    <span>Session Open</span>
                    <span>Intraday Pivot</span>
                    <Link href={`/terminal?symbol=${encodeURIComponent(selectedStock)}`} className="text-cyan-400 hover:underline">
                      Launch Live Chart →
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {["THYAO", "ASELS", "EREGL", "BTC", "NVDA"].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setSelectedStock(sym)}
                      className={`px-3 py-1 rounded text-xs font-bold transition ${
                        selectedStock === sym
                          ? "bg-[#00c896] text-black"
                          : "bg-[#161a26] text-white hover:bg-[#1e2436]"
                      }`}
                    >
                      {sym === "BTC" ? "BTC / USD" : sym}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sağdaki Açıklama Kutusu */}
              <div className="bg-[#0e121c] p-5 rounded-xl border border-[#1b2234] space-y-3">
                <span className="text-xs font-bold text-[#00c896] uppercase tracking-wider block">NE SAĞLAR?</span>
                <h4 className="text-base font-bold text-white">Sıfır Gecikmeli Piyasa Takibi</h4>
                <p className="text-xs text-[#8e97a8] leading-relaxed">
                  BIST 100 hisselerinden Amerikan teknoloji devlerine, altından Bitcoin'e kadar tüm varlıkları tek ekranda anlık izleyin.
                </p>
                <ul className="text-xs text-[#9aa2b1] space-y-1.5 pt-2">
                  <li>✓ 70'ten fazla küresel borsa</li>
                  <li>✓ Profesyonel teknik analiz indikatörleri</li>
                  <li>✓ Canlı derinlik ve hacim analizleri</li>
                </ul>
                <Link
                  href="/terminal"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-[#00c896] text-black font-bold text-xs"
                >
                  Ücretsiz Terminale Gir
                </Link>
              </div>
            </div>
            );
          })()}

          {/* Sekme 2: Yapay Zeka Finans Asistanı */}
          {activeTab === "ai" && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-4">
                <div className="bg-[#07090e] p-4 rounded-xl border border-[#161a26] space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#8e97a8]">
                    <span className="w-2 h-2 rounded-full bg-[#00d4ff]" />
                    <span>Soru Sorun (Mikrofonla veya Yazıyla):</span>
                  </div>

                  <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1e2538] text-sm text-white font-medium">
                    &ldquo;{aiQuery}&rdquo;
                  </div>

                  <div className="p-4 bg-[#0a141e] rounded-lg border border-[#00d4ff]/30 text-xs text-[#9ddcfc] leading-relaxed">
                    <span className="font-bold text-[#00d4ff] block mb-1">🤖 NUR AI Analist Yanıtı:</span>
                    {aiAnswer}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] text-[#6b7280]">Örnek Sorulara Tıklayın:</span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button
                      onClick={() => handleAiQuestion("NVIDIA bilançosu nasıl geldi?", "NVIDIA son çeyrekte $35.1 milyar gelir ve %94 büyüme açıkladı. Veri merkezi gelirleri beklentileri aştı.")}
                      className="px-2.5 py-1 rounded bg-[#141926] text-slate-300 hover:text-white hover:bg-[#1e2538]"
                    >
                      NVIDIA Bilançosu?
                    </button>
                    <button
                      onClick={() => handleAiQuestion("Altın fiyatları neden rekor kırıyor?", "Ons altın $2,785 seviyesinde. Küresel merkez bankalarının rezerv alımları ve faiz indirim döngüsü altını güçlendiriyor.")}
                      className="px-2.5 py-1 rounded bg-[#141926] text-slate-300 hover:text-white hover:bg-[#1e2538]"
                    >
                      Altın Neden Yükseliyor?
                    </button>
                    <button
                      onClick={() => handleAiQuestion("TCMB faiz kararı ne zaman?", "TCMB Para Politikası Kurulu toplantısı ayın üçüncü perşembesi gerçekleşecek. Mevcut politika faizi %50 seviyesinde.")}
                      className="px-2.5 py-1 rounded bg-[#141926] text-slate-300 hover:text-white hover:bg-[#1e2538]"
                    >
                      TCMB Faizi Ne Zaman?
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#0e121c] p-5 rounded-xl border border-[#1b2234] space-y-3">
                <span className="text-xs font-bold text-[#00d4ff] uppercase tracking-wider block">NE SAĞLAR?</span>
                <h4 className="text-base font-bold text-white">Kişisel Finans Danışmanınız</h4>
                <p className="text-xs text-[#8e97a8] leading-relaxed">
                  Binlerce sayfalık bilançoları okumak yerine yapay zekaya sorun. Şirket kârlarını, haberleri ve piyasa trendlerini saniyeler içinde özetlesin.
                </p>
                <ul className="text-xs text-[#9aa2b1] space-y-1.5 pt-2">
                  <li>✓ Türkçe ve İngilizce tam sesli destek</li>
                  <li>✓ Şirket bilançolarını anında çözümleme</li>
                  <li>✓ Objektif, sayılara dayalı analiz</li>
                </ul>
                <Link
                  href="/terminal/free"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-[#00d4ff] text-black font-bold text-xs"
                >
                  Yapay Zekayı Dene
                </Link>
              </div>
            </div>
          )}

          {/* Tab 4: NUR Media & Quant Broadcast Studio */}
          {activeTab === "tv" && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-3">
                <div className="relative aspect-video bg-black rounded-xl border border-[#1e2538] flex flex-col justify-between p-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-[#00c896] text-black font-bold text-[10px]">
                      GLOBE-NEWSROOM STUDIO • 8 MARKETS
                    </span>
                    <span className="text-xs text-white font-bold">
                      @NURFinance (EN) • @NURFinans (TR)
                    </span>
                  </div>

                  <div className="text-center my-auto space-y-1">
                    <span className="text-2xl">🎬</span>
                    <h4 className="text-lg font-bold text-white">
                      {locale === "tr"
                        ? "Günlük EN+TR Shorts & Mathematica Quant Yayını"
                        : "Automated EN+TR Daily Shorts & Mathematica Quant Studio"}
                    </h4>
                    <p className="text-xs text-[#8e97a8]">
                      {locale === "tr"
                        ? "Google Flow değişmeli haber masası B-roll + Pillow %100 metin/rakam tutarlılığı (9:16 & 16:9)"
                        : "Google Flow rotating newsroom desks + deterministic Pillow overlays (9:16 Shorts & 16:9 Landscape)"}
                    </p>
                  </div>

                  <div className="bg-black/80 backdrop-blur-md p-2 rounded text-xs text-[#f5a623] font-mono flex items-center justify-between">
                    <span>MATHEMATICA 13.2 + ARXIV Q-FIN + KEYLESS PULSE</span>
                    <Link href="/media" className="underline text-white font-bold">
                      {locale === "tr" ? "Stüdyoyu Aç →" : "Open Studio →"}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="bg-[#0e121c] p-5 rounded-xl border border-[#1b2234] space-y-3">
                <span className="text-xs font-bold text-[#f5a623] uppercase tracking-wider block">
                  {locale === "tr" ? "YENİ MİMARİ" : "WHAT IT DELIVERS"}
                </span>
                <h4 className="text-base font-bold text-white">
                  {locale === "tr" ? "Otonom Finans Medya Fabrikası" : "Autonomous Quant Media Factory"}
                </h4>
                <p className="text-xs text-[#8e97a8] leading-relaxed">
                  {locale === "tr"
                    ? "quark19 sunucusu her sabah ECB, Binance, Yahoo ve Mathematica 13.2 verilerinden EN+TR Shorts, yatay video ve araştırma bülteni üretir."
                    : "quark19 renders daily EN+TR Shorts, widescreen videos, and arXiv q-fin digests from zero-key market APIs and Mathematica 13.2."}
                </p>
                <ul className="text-xs text-[#9aa2b1] space-y-1.5 pt-2">
                  <li>✓ {locale === "tr" ? "Haftalık 12–14 EN+TR video ($0 API maliyeti)" : "12–14 EN+TR videos/week ($0 API cost)"}</li>
                  <li>✓ {locale === "tr" ? "Google Flow haber masaları + kesin veri overlay" : "Google Flow newsroom B-roll + exact market numbers"}</li>
                  <li>✓ {locale === "tr" ? "Gelirle büyüyen fazlar (Phase 0 → Phase 3)" : "Revenue-gated multi-language scaling (Phase 0 → 3)"}</li>
                </ul>
                <Link
                  href="/media"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-[#f5a623] text-black font-bold text-xs"
                >
                  {locale === "tr" ? "Medya Stüdyosunu Aç →" : "Open Media Studio →"}
                </Link>
              </div>
            </div>
          )}

          {/* Sekme 4: Ücretsiz Eğitsel Vergi Simülatörü (§2 StBerG) & RetailShield */}
          {activeTab === "tools" && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-4">
                <div className="bg-[#07090e] p-5 rounded-xl border border-[#161a26] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {locale === "tr" ? "Ücretsiz Vergi, Emeklilik & Güvenlik Araçları" : "100% Free Tax, Retirement & RetailShield Tools"}
                    </span>
                    <span className="text-xs font-bold text-[#a78bfa]">§2 StBerG Eğitsel · Sıfır Ücret</span>
                  </div>
                  <p className="text-xs text-[#8e97a8] leading-relaxed">
                    {locale === "tr"
                      ? "Çok-ülkeli eğitsel vergi etki simülatörü (§2 StBerG kapsamında tamamen ücretsiz), 1.000-yollu Monte Carlo emeklilik planlayıcısı ve RetailShield oltalama/borsa denetimi tek çatıda."
                      : "Multi-country educational tax impact estimator (100% free under §2 StBerG), 1,000-path Monte Carlo retirement planner, and RetailShield phishing/custody exposure scanner."}
                  </p>

                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1a2030]">
                      <span className="text-[#6b7280] block text-[10px]">Tax Simulator</span>
                      <span className="text-base font-bold text-white mt-1 block">€0 Free</span>
                      <span className="text-[10px] text-[#00c896]">§2 StBerG Educational</span>
                    </div>
                    <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1a2030]">
                      <span className="text-[#6b7280] block text-[10px]">Retirement MC</span>
                      <span className="text-base font-bold text-[#00d4ff] mt-1 block">1,000 Paths</span>
                      <span className="text-[10px] text-[#7a8090]">Inflation-adjusted</span>
                    </div>
                    <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1a2030]">
                      <span className="text-[#6b7280] block text-[10px]">RetailShield</span>
                      <span className="text-base font-bold text-[#a78bfa] mt-1 block">Phishing Scan</span>
                      <span className="text-[10px] text-[#00c896]">Exchange Audit</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0e121c] p-5 rounded-xl border border-[#1b2234] space-y-3">
                <span className="text-xs font-bold text-[#a78bfa] uppercase tracking-wider block">
                  {locale === "tr" ? "ÜCRETSİZ ERİŞİM" : "OPEN ACCESS"}
                </span>
                <h4 className="text-base font-bold text-white">
                  {locale === "tr" ? "Kart Gerekmeden Hemen Kullanın" : "Decision Tools Without Credit Card"}
                </h4>
                <p className="text-xs text-[#8e97a8] leading-relaxed">
                  {locale === "tr"
                    ? "Vergi ve emeklilik hesaplayıcıları yalnızca eğitsel tahmin araçlarıdır; ücretli vergi danışmanlığı değildir."
                    : "Educational estimation calculators for global portfolios and RetailShield security audits — zero background mining."}
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href="/tools"
                    className="block text-center py-2.5 rounded-lg bg-[#a78bfa] text-black font-bold text-xs"
                  >
                    {locale === "tr" ? "Ücretsiz Araçları Aç (/tools) →" : "Open Free Calculators (/tools) →"}
                  </Link>
                  <Link
                    href="/cyber-defense"
                    className="block text-center py-2 rounded-lg border border-[#a78bfa]/40 text-[#c4b5fd] font-bold text-xs"
                  >
                    RetailShield Security →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. BÖLÜM: NUR FINANCE NEDİR VE KİMLER İÇİN UYGUNDUR? */}
      <section id="nedir" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#181d2a]">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-mono font-bold tracking-widest text-[#00c896] uppercase block">
            KOLAY ANLAŞILIR VE ŞEFFAF
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-2">
            NUR Finance Nedir ve Size Ne Kazandırır?
          </h2>
          <p className="text-sm text-[#8e97a8] mt-2.5">
            Geleneksel terminaller pahalıdır ve yalnızca büyük fonlara açıktır. NUR Finance bu gücü herkese ulaştırır.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 bg-[#0a0e17] border border-[#181d2a] rounded-2xl space-y-3 hover:border-[#00c896]/40 transition-all">
            <span className="text-3xl">📊</span>
            <h3 className="text-base font-bold text-white">1. Canlı Borsa & Grafikler</h3>
            <p className="text-xs text-[#8e97a8] leading-relaxed">
              BIST 100 hisseleri, ABD teknoloji hisseleri, altın, petrol ve kripto varlıklar için profesyonel mum grafikleri ve anlık fiyatlar.
            </p>
          </div>

          <div className="p-6 bg-[#0a0e17] border border-[#181d2a] rounded-2xl space-y-3 hover:border-[#00d4ff]/40 transition-all">
            <span className="text-3xl">🤖</span>
            <h3 className="text-base font-bold text-white">2. Sesli Yapay Zeka Danışmanı</h3>
            <p className="text-xs text-[#8e97a8] leading-relaxed">
              Türkçe veya İngilizce soru sorun; şirketlerin bilançolarını, kâr durumlarını ve önemli haberleri saniyeler içinde analiz etsin.
            </p>
          </div>

          <div className="p-6 bg-[#0a0e17] border border-[#181d2a] rounded-2xl space-y-3 hover:border-[#f5a623]/40 transition-all">
            <span className="text-3xl">🎬</span>
            <h3 className="text-base font-bold text-white">
              {locale === "tr" ? "3. EN+TR Shorts & Quant Stüdyosu" : "3. EN+TR Shorts & Quant Studio"}
            </h3>
            <p className="text-xs text-[#8e97a8] leading-relaxed">
              {locale === "tr"
                ? "Google Flow haber masaları, Mathematica 13.2 Monte Carlo görselleri ve haftalık arXiv q-fin özetleriyle günlük otomatik yayın."
                : "Automated daily EN+TR market Shorts, Google Flow newsroom visuals, Mathematica 13.2 charts, and weekly arXiv q-fin video briefs."}
            </p>
          </div>

          <div className="p-6 bg-[#0a0e17] border border-[#181d2a] rounded-2xl space-y-3 hover:border-[#a78bfa]/40 transition-all">
            <span className="text-3xl">💻</span>
            <h3 className="text-base font-bold text-white">4. Web'de Aç veya Bilgisayara İndir</h3>
            <p className="text-xs text-[#8e97a8] leading-relaxed">
              İster tarayıcınızdan sıfır kurulumla tek tıkla kullanın, ister Windows ve Mac bilgisayarınıza profesyonel masaüstü programı olarak yükleyin.
            </p>
          </div>
        </div>
      </section>

      {/* 8. BÖLÜM: GERÇEK ZAMANLI PİYASA LİSTESİ (CANLI PİYASALAR) */}
      <section id="piyasalar" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#181d2a]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-[#00d4ff] uppercase block">
              CANLI FİYATLAR & PİYASA VERİSİ
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Dünya Borsaları Elinizin Altında
            </h2>
          </div>

          {/* Kategori Seçici */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0c101a] border border-[#1e2538] text-xs font-semibold">
            <button
              onClick={() => setActiveMarketCategory("turkey")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeMarketCategory === "turkey" ? "bg-[#00c896] text-black font-bold" : "text-[#8e97a8] hover:text-white"
              }`}
            >
              🇹🇷 Türkiye Piyasaları
            </button>
            <button
              onClick={() => setActiveMarketCategory("us")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeMarketCategory === "us" ? "bg-[#00c896] text-black font-bold" : "text-[#8e97a8] hover:text-white"
              }`}
            >
              🇺🇸 ABD & Küresel Borsalar
            </button>
            <button
              onClick={() => setActiveMarketCategory("crypto")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeMarketCategory === "crypto" ? "bg-[#00c896] text-black font-bold" : "text-[#8e97a8] hover:text-white"
              }`}
            >
              🪙 Kripto Varlıklar
            </button>
            <button
              onClick={() => setActiveMarketCategory("commodities")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeMarketCategory === "commodities" ? "bg-[#00c896] text-black font-bold" : "text-[#8e97a8] hover:text-white"
              }`}
            >
              🥇 Altın & Emtialar
            </button>
          </div>
        </div>

        {/* Canlı Tablo */}
        <div className="bg-[#0a0e17] border border-[#181d2a] rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs divide-y divide-[#181d2a]">
            <thead className="bg-[#080b12] text-[#6b7280]">
              <tr>
                <th className="py-3 px-4 font-semibold">VARLIK / ŞİRKET</th>
                <th className="py-3 px-4 font-semibold text-right">SON FİYAT</th>
                <th className="py-3 px-4 font-semibold text-right">GÜNLÜK DEĞİŞİM</th>
                <th className="py-3 px-4 font-semibold text-right hidden sm:table-cell">DETAY BİLGİ</th>
                <th className="py-3 px-4 font-semibold text-center">İŞLEM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141926]">
              {activeMarketCategory === "turkey" && (
                <>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">BIST 100 (XU100)</span><span className="text-[11px] text-[#7a8090]">Borsa İstanbul Gösterge Endeksi</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">9,140.20</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+1.45%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">92 Milyar ₺ Hacim</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=XU100" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">THYAO</span><span className="text-[11px] text-[#7a8090]">Türk Hava Yolları A.O.</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">282.50 ₺</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+2.15%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">4.8 Milyar ₺ Hacim</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=THYAO" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">USD / TRY</span><span className="text-[11px] text-[#7a8090]">Amerikan Doları / Türk Lirası</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">34.285 ₺</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+0.08%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">TCMB Gösterge Kuru</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=USDTRY" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">TCMB Politika Faizi</span><span className="text-[11px] text-[#7a8090]">1-Haftalık Repo Gösterge Faizi</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">%50.00</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#141926] text-slate-300">Sabit</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Merkez Bankası Resmi</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?view=economic-data" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Raporu Gör →</Link></td>
                  </tr>
                </>
              )}

              {activeMarketCategory === "us" && (
                <>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">S&P 500 (SPX)</span><span className="text-[11px] text-[#7a8090]">ABD'nin En Büyük 500 Şirketi</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">5,842.10</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+0.84%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">New York Borsası</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=SPX" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">NVDA (NVIDIA)</span><span className="text-[11px] text-[#7a8090]">NVIDIA Corporation</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$142.50</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+3.42%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Yapay Zeka Çipleri</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=NVDA" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">AAPL (Apple)</span><span className="text-[11px] text-[#7a8090]">Apple Inc.</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$224.20</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+0.45%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Teknoloji Devi</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=AAPL" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                </>
              )}

              {activeMarketCategory === "crypto" && (
                <>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">Bitcoin (BTC)</span><span className="text-[11px] text-[#7a8090]">Dijital Altın • Lider Kripto Varlık</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$91,480.00</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+4.82%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">$1.8 Trilyon Piyasa Değeri</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=BTC" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">Ethereum (ETH)</span><span className="text-[11px] text-[#7a8090]">Akıllı Sözleşmeler Ağı</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$3,180.40</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+3.20%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">DeFi & Web3 Ekosistemi</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=ETH" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">Solana (SOL)</span><span className="text-[11px] text-[#7a8090]">Yüksek Hızlı Layer-1 Ağı</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$210.40</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+3.95%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Canlı Spot Piyasa</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=SOL-USD" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                </>
              )}

              {activeMarketCategory === "commodities" && (
                <>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">Ons Altın (XAU)</span><span className="text-[11px] text-[#7a8090]">Spot Altın Fiyatı / USD</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$2,785.40</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+0.62%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Tarihi Zirve Bölgesi</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=XAU" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">Brent Petrol</span><span className="text-[11px] text-[#7a8090]">Küresel Gösterge Ham Petrol / Varil</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$78.45</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+1.40%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Enerji Piyasaları</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=BRENT" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                  <tr className="hover:bg-[#101522] transition-colors">
                    <td className="py-3.5 px-4"><span className="font-bold text-white block text-sm">Gümüş (XAG)</span><span className="text-[11px] text-[#7a8090]">Spot Gümüş Fiyatı / USD</span></td>
                    <td className="py-3.5 px-4 text-right font-bold text-white text-sm">$33.85</td>
                    <td className="py-3.5 px-4 text-right"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#00c896]/15 text-[#00c896]">+1.85%</span></td>
                    <td className="py-3.5 px-4 text-right text-[#8e97a8] hidden sm:table-cell">Sanayi & Kıymetli Maden</td>
                    <td className="py-3.5 px-4 text-center"><Link href="/terminal/pro?symbol=XAG" className="px-2.5 py-1 rounded bg-[#141926] text-[#00c896] hover:bg-[#00c896] hover:text-black font-bold text-xs transition-colors">Grafiği Aç →</Link></td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 9. BÖLÜM: 33 PANELLİ KURUMSAL TERMINAL (PROFESYONELLER İÇİN) */}
      <section id="ozellikler" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#181d2a]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-[#00c896] uppercase block">
              PROFESYONEL VE HEDGE FON MASALARI İÇİN
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              32 Gelişmiş Finans & Analiz Paneli
            </h2>
            <p className="text-xs text-[#8e97a8] mt-1">Tek bir ekranda ihtiyacınız olan tüm finansal araçları açın, pencereleri istediğiniz gibi sürükleyin ve yerleştirin.</p>
          </div>

          <Link
            href="/terminal"
            className="px-4 py-2 rounded-xl bg-[#00d4ff] text-black font-bold text-xs hover:scale-105 transition-all shrink-0"
          >
            Tüm 32 Paneli Aç →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">⚡</span>
            <h4 className="text-sm font-bold text-white">Emir Hazırlama Sistemi (OPS) &amp; Paper Sandbox</h4>
            <p className="text-xs text-[#8e97a8]">Simüle edilmiş sanal emir defteri ve dinamik risk limitleriyle stratejilerinizi test edin (§32 KWG non-custodial).</p>
          </div>
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">📈</span>
            <h4 className="text-sm font-bold text-white">60 FPS Donanım Hızlandırmalı Grafikler</h4>
            <p className="text-xs text-[#8e97a8]">RSI, MACD, Bollinger ve hareketli ortalamalarla donatılmış ultra akıcı grafik motoru.</p>
          </div>
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">🧪</span>
            <h4 className="text-sm font-bold text-white">Geriye Dönük Strateji Testi (Backtest)</h4>
            <p className="text-xs text-[#8e97a8]">1990'dan günümüze tüm piyasa krizlerinde stratejinizin nasıl çalıştığını saniyeler içinde test edin.</p>
          </div>
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">🏛️</span>
            <h4 className="text-sm font-bold text-white">Resmi Şirket Bilançoları (SEC EDGAR)</h4>
            <p className="text-xs text-[#8e97a8]">Şirketlerin resmi gelir tabloları, borçluluk durumları ve nakit akışları ham veri olarak önünüzde.</p>
          </div>
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">🌐</span>
            <h4 className="text-sm font-bold text-white">3D Küre & Jeopolitik Risk Haritası</h4>
            <p className="text-xs text-[#8e97a8]">Hürmüz Boğazı ve Süveyş Kanalı'ndaki petrol tankerlerini ve küresel kriz bölgelerini 3D kürede izleyin.</p>
          </div>
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">⌨️</span>
            <h4 className="text-sm font-bold text-white">Bloomberg Kısayol Kodları (CLI)</h4>
            <p className="text-xs text-[#8e97a8]">QUOTE, GP, FA, OVME, PORT ve RISK tuşlayarak klasik borsa terminalleri gibi ışık hızında gezinin.</p>
          </div>
        </div>
      </section>

      {/* 10. BÖLÜM: FİYATLANDIRMA & ÜYELİK SEÇENEKLERİ */}
      <section id="fiyatlar" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#181d2a]">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono font-bold tracking-widest text-[#f5a623] uppercase block">
            SOVEREIGN HYBRID v8.1 • STRIPE EUR / USD SAAS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Şeffaf Planlar &amp; Bölgesel Fiyatlandırma
          </h2>
          <p className="text-xs text-[#8e97a8] mt-2">
            Ücretsiz Observer katmanından yıllık €99/ay Quant &amp; Macro Pro masasına kadar BYOK veri şeffaflığı ve Reg. (EU) 2018/302 uyumlu fiyatlar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Plan 1: Observer (Free) */}
          <div className="bg-[#0a0e17] border border-[#181d2a] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#00c896]/15 text-[#00c896]">OBSERVER</span>
              <h3 className="text-lg font-bold text-white mt-2">{TIER_CATALOG.observer.name}</h3>
              <div className="mt-2 text-3xl font-extrabold text-white">€0 <span className="text-xs text-[#7a8090] font-normal">/ Forever</span></div>
              <p className="text-xs text-[#8e97a8] mt-2">{TIER_CATALOG.observer.tagline}</p>
              <ul className="mt-4 space-y-2 text-xs text-[#9aa2b1]">
                <li>✓ 3D Küre önizleme &amp; 6 çekirdek panel</li>
                <li>✓ Keyless kripto &amp; 15dk gecikmeli hisse/FX/makro</li>
                <li>✓ %100 Ücretsiz Vergi &amp; Emeklilik Araçları (§2 StBerG)</li>
                <li>✓ Kart gerekmez · 5 Free AI sorgu/gün</li>
              </ul>
            </div>
            <Link href="/terminal/free" className="mt-6 w-full py-2.5 rounded-lg bg-[#00c896] text-black font-bold text-xs text-center">
              Hemen Başla (€0)
            </Link>
          </div>

          {/* Plan 2: Quant & Macro Pro (Hero) */}
          <div className="bg-[#0c101a] border-2 border-[#6366f1] rounded-2xl p-6 flex flex-col justify-between relative shadow-[0_0_24px_rgba(99,102,241,0.2)]">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#6366f1] text-white text-[10px] font-extrabold whitespace-nowrap">
              MOST POPULAR · {PRICING_EXPERIMENT_FLAGS.foundingWindowDays}-DAY FOUNDING LOCK
            </span>
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#6366f1]/15 text-[#a5b4fc]">HERO DESK</span>
              <h3 className="text-lg font-bold text-white mt-2">{TIER_CATALOG.quant_pro.name}</h3>
              <div className="mt-2 text-3xl font-extrabold text-white">
                €99/mo <span className="text-xs text-[#7a8090] font-normal">billed annually (€1,188/yr)</span>
              </div>
              <p className="text-[11px] text-emerald-400 mt-1 font-semibold">
                Save 33% vs €149/mo monthly · Pro Charting starts at €39/mo annual (€49/mo monthly)
              </p>
              <ul className="mt-4 space-y-2 text-xs text-[#9aa2b1]">
                <li>✓ Tüm 32 terminal paneli &amp; 13 dil Sesli Brifing</li>
                <li>✓ IASAM Rejim Sinyalleri, 100K Sobol CVaR &amp; HRP</li>
                <li>✓ SEC EDGAR XBRL Forensic &amp; 5 AI Brains (500/gün)</li>
                <li>✓ BYOK Piyasa Verisi (Finnhub / Polygon / Alpaca)</li>
              </ul>
            </div>
            <Link href="/pricing" className="mt-6 w-full py-2.5 rounded-lg bg-[#6366f1] hover:bg-[#5558e3] text-white font-bold text-xs text-center transition-colors">
              View All Plans &amp; PPP Zones →
            </Link>
          </div>

          {/* Plan 3: Institutional & Sovereign B2B */}
          <div className="bg-[#0a0e17] border border-[#f5a623]/40 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#f5a623]/15 text-[#f5a623]">TEAMS &amp; B2B</span>
              <h3 className="text-lg font-bold text-white mt-2">Institutional &amp; Sovereign</h3>
              <div className="mt-2 text-3xl font-extrabold text-white">€449+/mo <span className="text-xs text-[#7a8090] font-normal">/ B2B</span></div>
              <p className="text-xs text-[#8e97a8] mt-2">3–10 koltuklu fon masaları, RegTech/DORA Radar ve Sovereign OSINT / NUR-FCDS.</p>
              <ul className="mt-4 space-y-2 text-xs text-[#9aa2b1]">
                <li>✓ Institutional (€449/mo · 3 koltuk) &amp; Enterprise (€999/mo · 10 koltuk)</li>
                <li>✓ White-Label Client PDF &amp; REST Signal API</li>
                <li>✓ Sovereign OSINT ($25K–€100K/yıl) &amp; NUR-FCDS SLA</li>
                <li>✓ Stripe EUR/USD faturalandırma &amp; §312k BGB iptal</li>
              </ul>
            </div>
            <Link href="/pricing" className="mt-6 w-full py-2.5 rounded-lg bg-[#f5a623] text-black font-bold text-xs text-center">
              Explore Enterprise &amp; Sovereign →
            </Link>
          </div>
        </div>
      </section>

      {/* 11. BÖLÜM: ÇOKLU MONİTÖR & TARAYICI DOĞRUDAN ERİŞİM */}
      <section id="indir" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#181d2a]">
        <div className="bg-gradient-to-r from-[#0c101a] to-[#07090e] border border-[#1b2234] rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto space-y-6">
          <span className="text-xs font-mono font-bold tracking-widest text-[#00d4ff] uppercase block">
            BROWSER-NATIVE WORKSTATION • DUAL-SCREEN POPOUT
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            Kurulumsuz 60 FPS Web Terminal &amp; Çoklu Monitör
          </h2>
          <p className="text-sm text-[#8e97a8] max-w-2xl mx-auto leading-relaxed">
            Ağır masaüstü kurulumu gerekmez. Tüm grafikleri ve 3D Küreyi <code className="text-cyan-300">/terminal?popout=...</code> ile ikinci monitörünüze ayırın veya tarayıcınızdan PWA olarak ekleyin.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/terminal"
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-200 text-black font-bold text-xs shadow-lg hover:scale-105 transition-all"
            >
              🚀 Web Terminalini Başlat
            </Link>
            <Link
              href="/earth"
              className="px-6 py-3 rounded-xl bg-[#141926] hover:bg-[#1e2538] text-white border border-[#2a344a] font-bold text-xs hover:scale-105 transition-all"
            >
              🌍 3D Küre Demosu (/earth)
            </Link>
            <Link
              href="/enterprise"
              className="px-6 py-3 rounded-xl bg-[#141926] hover:bg-[#1e2538] text-white border border-[#2a344a] font-bold text-xs hover:scale-105 transition-all"
            >
              🛡️ Kurumsal &amp; NUR-FCDS
            </Link>
          </div>

          <p className="text-[11px] text-[#6b7280]">
            Sürüm: v8.1 Sovereign Hybrid • Zero-Key Live Feeds • EU 2018/302 Uyumlu
          </p>
        </div>
      </section>

      {/* 12. KURUMSAL VE ŞEFFAF FOOTER */}
      <footer className="border-t border-[#181c28] bg-[#05070a] py-12 px-4 sm:px-6 text-xs text-[#7a8090]">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <EagleCrest size={24} />
                <span className="font-extrabold text-white text-sm">NUR FINANCE</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                {locale === "tr"
                  ? "Yatırımcılar ve analistler için bağımsız küresel piyasa terminali, Mathematica quant motoru ve otonom finans medya stüdyosu."
                  : "Independent global market intelligence terminal, Mathematica quant signals engine, and automated EN+TR financial media studio."}
              </p>
              <div className="text-[10px] text-[#00c896] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00c896]" />
                <span>TÜM SİSTEMLER AKTİF (18ms)</span>
              </div>
            </div>

            <div>
              <span className="font-bold text-white block mb-3">HIZLI GEZİNTİ</span>
              <ul className="space-y-2">
                <li><Link href="/terminal" className="hover:text-white transition-colors">Web Terminali (Observer)</Link></li>
                <li><Link href="/terminal" className="hover:text-white transition-colors">Pro Workspace (32 Panel)</Link></li>
                <li><Link href="/media" className="hover:text-white transition-colors">{locale === "tr" ? "Medya & Shorts Stüdyosu" : "Media & Shorts Studio"}</Link></li>
                <li><Link href="/enterprise" className="hover:text-white transition-colors">Kurumsal &amp; NUR-FCDS</Link></li>
                <li><Link href="/status" className="hover:text-white transition-colors">Sistem Sağlık Durumu</Link></li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-3">DESTEK &amp; İLETİŞİM</span>
              <ul className="space-y-2">
                <li><Link href="/pricing" className="hover:text-white transition-colors">Fiyatlandırma (/pricing)</Link></li>
                <li><Link href="/auth/register" className="hover:text-white transition-colors">Hesap Aç / Kayıt Ol</Link></li>
                <li><Link href="/auth/login" className="hover:text-white transition-colors">Kurumsal Giriş</Link></li>
                <li><span>Destek: {LEGAL_ENTITY.supportEmail}</span></li>
                <li><span>Resmi Web: nurfinans.com</span></li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-3">YASAL UYARI &amp; ŞEFFAFLIK</span>
              <p className="text-[11px] leading-relaxed text-[#6b7280]">
                {LEGAL_ENTITY.tradingSandboxNotice} {LEGAL_ENTITY.taxToolBoundaryNotice}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-[10px]">
                <Link href={LEGAL_ENTITY.legalRoutes.impressum} className="hover:text-white underline">Impressum (§5 DDG)</Link>
                <Link href={LEGAL_ENTITY.legalRoutes.privacy} className="hover:text-white underline">Privacy (GDPR)</Link>
                <Link href={LEGAL_ENTITY.legalRoutes.terms} className="hover:text-white underline">AGB</Link>
                <Link href={LEGAL_ENTITY.legalRoutes.disclaimer} className="hover:text-white underline">Disclaimer</Link>
                <Link href={LEGAL_ENTITY.legalRoutes.cancel} className="text-amber-300 hover:text-amber-200 underline">Verträge hier kündigen</Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#141926] text-center text-[11px] text-[#555d6e]">
            © 2026 {LEGAL_ENTITY.legalName} ({LEGAL_ENTITY.canonicalOrigin}). Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
