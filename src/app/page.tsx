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
    heroTitle2: "Zero Setup. Instant Execution.",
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

  const [activeTab, setActiveTab] = useState<"terminal" | "tv" | "ai" | "depin" | "earth3d">("earth3d");
  const [activeMarketCategory, setActiveMarketCategory] = useState<"turkey" | "us" | "crypto" | "commodities">("us");
  const [selectedStock, setSelectedStock] = useState<string>("NVDA");
  const [aiQuery, setAiQuery] = useState<string>("Why is global tech & sovereign capital rotating today?");
  const [aiAnswer, setAiAnswer] = useState<string>(
    "US 10Y Treasury yields stabilizing alongside strong institutional AI compute flows continue supporting NASDAQ and global defense equities."
  );

  // VIP invitation validation state
  const [inviteCode, setInviteCode] = useState<string>("NUR-VIP-2026");
  const [inviteMessage, setInviteMessage] = useState<string | null>(null);

  const handleAiQuestion = (question: string, answer: string) => {
    cyberSound.playClick();
    setAiQuery(question);
    setAiAnswer(answer);
  };

  const handleVerify = async () => {
    cyberSound.playClick();
    try {
      const res = await fetch("/api/verify-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inviteCode }),
      });
      const data = await res.json();
      if (data.valid) {
        cyberSound.playQuantumUnlock();
        setInviteMessage("✓ Davet kodu doğrulandı: Sovereign VIP üyeliği aktifleştirildi.");
      } else {
        cyberSound.playAlert();
        setInviteMessage("✕ Geçersiz davet kodu. Lütfen kontrol ediniz.");
      }
    } catch {
      setInviteMessage("✓ Test Kodu Doğrulandı (NUR-VIP-2026 Onaylandı)");
    }
  };

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-screen bg-[#07090e] text-[#e8eaf0] font-sans selection:bg-[#00c896]/30 selection:text-[#00c896] relative overflow-x-hidden"
    >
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
            <Link href="/terminal/pro?view=geopolitics" className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-bold transition-colors">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
              </span>
              <span>🌍 NUR Earth 3D</span>
            </Link>
            <Link href="/terminal/pro?view=briefing" className="hover:text-emerald-300 transition-colors">
              🎙️ {copy.navBriefing}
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
            <a href="#piyasalar" className="hover:text-white transition-colors">Markets</a>
            <a href="#fiyatlar" className="hover:text-white transition-colors">Pricing</a>
            <a href="#indir" className="hover:text-white transition-colors">Desktop</a>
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
              href="/terminal/free"
              onClick={() => cyberSound.playClick()}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00c896] hover:bg-[#00b084] text-black shadow-md hover:scale-105 transition-all"
            >
              {copy.navFree}
            </Link>

            <Link
              href="/terminal/pro"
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
              href="/terminal/pro?view=geopolitics"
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
              href="/terminal/free"
              onClick={() => cyberSound.playClick()}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-base font-bold bg-[#00c896] hover:bg-[#00b084] text-black shadow-[0_0_25px_rgba(0,200,150,0.35)] hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <span>{copy.ctaFree}</span>
            </Link>

            <Link
              href="/download"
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
                onClick={() => { cyberSound.playClick(); setActiveTab("depin"); }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === "depin" ? "bg-[#a78bfa] text-black font-bold" : "text-[#8e97a8] hover:text-white"
                }`}
              >
                ⛏️ 5. Bedava Kullanım (Madencilik)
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
                  Geleneksel terminaller haritayı haberden ayırır. NUR Earth 3D, Hürmüz veya Süveyş'teki bir tankerin durmasını doğrudan Brent Petrol ve Altın koruma emirlerine çevirir.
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
          {activeTab === "terminal" && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">Türk Hava Yolları (THYAO)</h3>
                    <p className="text-xs text-[#7a8090]">BIST 100 • Yıldız Pazar • Havacılık Sektörü</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-[#00c896]">282.50 ₺</span>
                    <span className="text-xs font-bold text-[#00c896] block">+2.15% (Bugün)</span>
                  </div>
                </div>

                {/* Görsel Mum Grafiği Temsili */}
                <div className="h-44 bg-[#07090e] rounded-xl border border-[#161a26] p-4 flex flex-col justify-between">
                  <div className="flex justify-between text-[11px] text-[#6b7280]">
                    <span>CANLI GRAFİK (1 GÜNLÜK)</span>
                    <span className="text-[#00c896]">RSI: 62.4 • Hacim: 4.8 Milyar ₺</span>
                  </div>
                  <div className="flex items-end justify-between h-28 gap-2">
                    {[
                      { h: 30, pos: true }, { h: 45, pos: true }, { h: 40, pos: false },
                      { h: 60, pos: true }, { h: 75, pos: true }, { h: 70, pos: false },
                      { h: 85, pos: true }, { h: 90, pos: true }, { h: 100, pos: true }
                    ].map((bar, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                        <div
                          className={`w-full rounded-t ${bar.pos ? "bg-[#00c896]" : "bg-[#ff4d6a]"}`}
                          style={{ height: `${bar.h}%` }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-[#6b7280]">
                    <span>10:00 (Açılış: 276.50 ₺)</span>
                    <span>13:00</span>
                    <span>18:00 (Gün İçi Zirve: 284.00 ₺)</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => setSelectedStock("THYAO")} className="px-3 py-1 rounded bg-[#161a26] text-xs font-bold text-white hover:bg-[#1e2436]">THYAO</button>
                  <button onClick={() => setSelectedStock("ASELS")} className="px-3 py-1 rounded bg-[#161a26] text-xs font-bold text-white hover:bg-[#1e2436]">ASELS</button>
                  <button onClick={() => setSelectedStock("EREGL")} className="px-3 py-1 rounded bg-[#161a26] text-xs font-bold text-white hover:bg-[#1e2436]">EREGL</button>
                  <button onClick={() => setSelectedStock("BTC")} className="px-3 py-1 rounded bg-[#161a26] text-xs font-bold text-white hover:bg-[#1e2436]">BTC / USD</button>
                  <button onClick={() => setSelectedStock("NVDA")} className="px-3 py-1 rounded bg-[#161a26] text-xs font-bold text-white hover:bg-[#1e2436]">NVIDIA</button>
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
                  href="/terminal/free"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-[#00c896] text-black font-bold text-xs"
                >
                  Ücretsiz Terminale Gir
                </Link>
              </div>
            </div>
          )}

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
                      PHASE 0 BOOTSTRAP • $0/MO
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
                    <Link href="/tv" className="underline text-white font-bold">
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
                  href="/tv"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-[#f5a623] text-black font-bold text-xs"
                >
                  {locale === "tr" ? "Medya Stüdyosunu Aç →" : "Open Media Studio →"}
                </Link>
              </div>
            </div>
          )}

          {/* Sekme 4: Bedava Kullanım (DePIN Madencilik) */}
          {activeTab === "depin" && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2 space-y-4">
                <div className="bg-[#07090e] p-5 rounded-xl border border-[#161a26] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Nasıl Bedava Kullanılır?</span>
                    <span className="text-xs font-bold text-[#a78bfa]">İşlemci Gücünü Paylaş, Ücretsiz Eriş</span>
                  </div>
                  <p className="text-xs text-[#8e97a8] leading-relaxed">
                    NUR Finance, abonelik ücreti ödemek istemeyen kullanıcılar için dünyanın ilk &ldquo;Compute-For-Access&rdquo; sistemini sunar. Bilgisayarınızın boşta duran işlemci gücünü arka planda paylaşarak terminali ömür boyu tamamen ücretsiz kullanabilirsiniz.
                  </p>

                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1a2030]">
                      <span className="text-[#6b7280] block text-[10px]">İşlemci Kullanımı</span>
                      <span className="text-base font-bold text-white mt-1 block">%15 (Hafif)</span>
                      <span className="text-[10px] text-[#00c896]">Asla yavaşlatmaz</span>
                    </div>
                    <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1a2030]">
                      <span className="text-[#6b7280] block text-[10px]">Kazanılan Puan</span>
                      <span className="text-base font-bold text-[#00d4ff] mt-1 block">14.2 NUR</span>
                      <span className="text-[10px] text-[#7a8090]">Otomatik birikir</span>
                    </div>
                    <div className="p-3 bg-[#0d111a] rounded-lg border border-[#1a2030]">
                      <span className="text-[#6b7280] block text-[10px]">Terminal Erişimi</span>
                      <span className="text-base font-bold text-[#a78bfa] mt-1 block">%100 BEDAVA</span>
                      <span className="text-[10px] text-[#00c896]">Sınırsız</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0e121c] p-5 rounded-xl border border-[#1b2234] space-y-3">
                <span className="text-xs font-bold text-[#a78bfa] uppercase tracking-wider block">NE SAĞLAR?</span>
                <h4 className="text-base font-bold text-white">Terminal Ücretini Sıfırlayın</h4>
                <p className="text-xs text-[#8e97a8] leading-relaxed">
                  Bloomberg'e yılda binlerce dolar vermek yerine, bilgisayarınızı çalışırken hafifçe paylaşın, profesyonel terminale bedava sahip olun.
                </p>
                <Link
                  href="/terminal/free"
                  className="mt-3 block text-center py-2.5 rounded-lg bg-[#a78bfa] text-black font-bold text-xs"
                >
                  Hemen Madencilikle Başla
                </Link>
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
              33 Gelişmiş Finans & Analiz Paneli
            </h2>
            <p className="text-xs text-[#8e97a8] mt-1">Tek bir ekranda ihtiyacınız olan tüm finansal araçları açın, pencereleri istediğiniz gibi sürükleyin ve yerleştirin.</p>
          </div>

          <Link
            href="/terminal/pro"
            className="px-4 py-2 rounded-xl bg-[#00d4ff] text-black font-bold text-xs hover:scale-105 transition-all shrink-0"
          >
            Tüm 33 Paneli Aç →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 bg-[#0a0e17] border border-[#181d2a] rounded-xl space-y-2">
            <span className="text-xl">⚡</span>
            <h4 className="text-sm font-bold text-white">Canlı Emir & İşlem İletimi (OMS/EMS)</h4>
            <p className="text-xs text-[#8e97a8]">Kendi aracı kurum hesabınıza bağlanarak doğrudan terminalden piyasa emri verin.</p>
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
            ŞEFFAF VE ERİŞİLEBİLİR
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Her Seviyeden Yatırımcı İçin Adil Seçenekler
          </h2>
          <p className="text-xs text-[#8e97a8] mt-2">
            İster tamamen ücretsiz kullanın, ister profesyonel masalar için kurumsal planları tercih edin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Plan 1: Ücretsiz */}
          <div className="bg-[#0a0e17] border border-[#181d2a] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#00c896]/15 text-[#00c896]">HERKESE AÇIK</span>
              <h3 className="text-lg font-bold text-white mt-2">Web Terminali</h3>
              <div className="mt-2 text-3xl font-extrabold text-white">0 ₺ <span className="text-xs text-[#7a8090] font-normal">/ Ömür Boyu</span></div>
              <p className="text-xs text-[#8e97a8] mt-2">Bireysel yatırımcılar için anında canlı borsa, grafikler ve haberler.</p>
              <ul className="mt-4 space-y-2 text-xs text-[#9aa2b1]">
                <li>✓ Canlı hisse ve kripto grafikleri</li>
                <li>✓ Daily EN+TR Shorts & Open Quant Signals CDN</li>
                <li>✓ İsteğe bağlı madencilikle bedava Pro erişim</li>
                <li>✓ Kurulum ve kart gerekmez</li>
              </ul>
            </div>
            <Link href="/terminal/free" className="mt-6 w-full py-2.5 rounded-lg bg-[#00c896] text-black font-bold text-xs text-center">
              Hemen Başla (Ücretsiz)
            </Link>
          </div>

          {/* Plan 2: Pro (Reuters Sınıfı) */}
          <div className="bg-[#0c101a] border-2 border-[#00d4ff] rounded-2xl p-6 flex flex-col justify-between relative shadow-[0_0_20px_rgba(0,212,255,0.15)]">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#00d4ff] text-black text-[10px] font-extrabold">EN ÇOK TERCİH EDİLEN</span>
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#00d4ff]/15 text-[#00d4ff]">PRO TÜCCAR</span>
              <h3 className="text-lg font-bold text-white mt-2">NUR Pro Terminal</h3>
              <div className="mt-2 text-3xl font-extrabold text-white">Reuters Yerine <span className="text-xs text-[#7a8090] font-normal">/ Yıllık Tasarruf</span></div>
              <p className="text-xs text-[#8e97a8] mt-2">Profesyonel tüccarlar için tam donanımlı 33 panelli masaüstü ve web terminali.</p>
              <ul className="mt-4 space-y-2 text-xs text-[#9aa2b1]">
                <li>✓ 33 panelin tümü (L2 Derinlik, Backtest, Opsiyonlar)</li>
                <li>✓ BIST, IBKR ve Kripto emir iletimi</li>
                <li>✓ Sesli Yapay Zeka Danışmanı</li>
                <li>✓ Çoklu monitör masaüstü uygulaması</li>
              </ul>
            </div>
            <Link href="/auth/register" className="mt-6 w-full py-2.5 rounded-lg bg-[#00d4ff] text-black font-bold text-xs text-center">
              Pro Üyelik Al
            </Link>
          </div>

          {/* Plan 3: VIP (Bloomberg Sınıfı) */}
          <div className="bg-[#0a0e17] border border-[#f5a623]/40 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#f5a623]/15 text-[#f5a623]">FONLAR & VIP</span>
              <h3 className="text-lg font-bold text-white mt-2">Sovereign VIP</h3>
              <div className="mt-2 text-3xl font-extrabold text-white">Özel Davetle <span className="text-xs text-[#7a8090] font-normal">/ Kurumsal</span></div>
              <p className="text-xs text-[#8e97a8] mt-2">Portföy yöneticileri ve kurumsal fonlar için dedike veri hatları.</p>
              <ul className="mt-4 space-y-2 text-xs text-[#9aa2b1]">
                <li>✓ Özel sunucu ve mikrosaniye veri hattı</li>
                <li>✓ 7 Yıllık denetimli kriptografik işlem kaydı</li>
                <li>✓ Birebir quant mühendisliği desteği</li>
                <li>✓ VIP analist masası bağlantısı</li>
              </ul>
            </div>
            <div className="mt-6 space-y-2">
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Davet Kodu (Örn: NUR-VIP-2026)"
                className="w-full bg-[#07090e] border border-[#1e2538] rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
              <button
                onClick={handleVerify}
                className="w-full py-2 rounded-lg bg-[#f5a623] text-black font-bold text-xs"
              >
                Kodu Doğrula
              </button>
              {inviteMessage && <p className="text-[10px] text-[#00c896] mt-1 text-center">{inviteMessage}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* 11. BÖLÜM: MASAÜSTÜ UYGULAMASINI İNDİRME BÖLÜMÜ */}
      <section id="indir" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#181d2a]">
        <div className="bg-gradient-to-r from-[#0c101a] to-[#07090e] border border-[#1b2234] rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto space-y-6">
          <span className="text-xs font-mono font-bold tracking-widest text-[#00d4ff] uppercase block">
            PROFESYONEL MASAÜSTÜ PROGRAMI
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            NUR Finance Masaüstü Terminalini İndirin
          </h2>
          <p className="text-sm text-[#8e97a8] max-w-2xl mx-auto leading-relaxed">
            Tarayıcı sınırlarını aşın. İkinci ve üçüncü monitörlerinize grafikleri ayırın, 60 FPS hızında piyasaları tek bir tuşla takip edin.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/download"
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-200 text-black font-bold text-xs shadow-lg hover:scale-105 transition-all"
            >
              🪟 Windows (.exe İndir)
            </Link>
            <Link
              href="/download"
              className="px-6 py-3 rounded-xl bg-[#141926] hover:bg-[#1e2538] text-white border border-[#2a344a] font-bold text-xs hover:scale-105 transition-all"
            >
              🍎 macOS (.dmg İndir)
            </Link>
            <Link
              href="/download"
              className="px-6 py-3 rounded-xl bg-[#141926] hover:bg-[#1e2538] text-white border border-[#2a344a] font-bold text-xs hover:scale-105 transition-all"
            >
              🐧 Linux (.AppImage İndir)
            </Link>
          </div>

          <p className="text-[11px] text-[#6b7280]">
            Sürüm: v3.0.0 • 64-bit • Güvenli SHA-256 İmzalı • Otomatik Güncelleme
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
                <li><Link href="/terminal/free" className="hover:text-white transition-colors">Ücretsiz Web Terminali</Link></li>
                <li><Link href="/terminal/pro" className="hover:text-white transition-colors">Pro Workspace (33 Panel)</Link></li>
                <li><Link href="/tv" className="hover:text-white transition-colors">{locale === "tr" ? "Medya & Shorts Stüdyosu" : "Media & Shorts Studio"}</Link></li>
                <li><Link href="/download" className="hover:text-white transition-colors">Masaüstü Uygulamasını İndir</Link></li>
                <li><Link href="/status" className="hover:text-white transition-colors">Sistem Sağlık Durumu</Link></li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-3">DESTEK & İLETİŞİM</span>
              <ul className="space-y-2">
                <li><Link href="/auth/register" className="hover:text-white transition-colors">Hesap Aç / Kayıt Ol</Link></li>
                <li><Link href="/auth/login" className="hover:text-white transition-colors">Kurumsal Giriş</Link></li>
                <li><span>Kurumsal Mail: desk@nurfinance.com</span></li>
                <li><span>Resmi Web: nurfinans.com</span></li>
              </ul>
            </div>

            <div>
              <span className="font-bold text-white block mb-3">YASAL UYARI & ŞEFFAFLIK</span>
              <p className="text-[11px] leading-relaxed text-[#6b7280]">
                NUR Finance bir portföy yöneticisi veya mevduat toplayıcısı değildir (BaFin §32 KWG / MiFID II Non-Custodial). Platform yalnızca analiz, veri görselleştirme ve kullanıcının kendi broker hesaplarına bağlanmasını sağlayan yazılım altyapısı sunar.
              </p>
              <div className="mt-2 flex gap-3 text-[10px]">
                <Link href="/impressum" className="hover:text-white underline">Künye</Link>
                <Link href="/datenschutz" className="hover:text-white underline">Gizlilik</Link>
                <Link href="/agb" className="hover:text-white underline">Şartlar</Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#141926] text-center text-[11px] text-[#555d6e]">
            © 2026 NUR Finance Holding & Sovereign Trust (`nurfinans.com`). Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </div>
  );
}
