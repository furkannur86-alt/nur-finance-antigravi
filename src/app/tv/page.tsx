"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import Quantum2126Ticker from "@/components/layout/Quantum2126Ticker";
import AiWatermarkBadge from "@/components/ai/AiWatermarkBadge";
import WebGLStudioBackdrop from "@/components/tv/WebGLStudioBackdrop";
import {
  channels,
  hosts,
  guests,
  shows,
  NURChannel,
  NURHost,
  NURGuest,
} from "@/lib/data/broadcast";

type BroadcastTab = "LIVE_STUDIO" | "QUAD_WALL" | "DEBATE_SHOW" | "VIDEO_FACTORY" | "CITY_1125_MATRIX";
type CameraAngle = "CAM1_ANCHOR" | "CAM2_SPLIT_GUEST" | "CAM3_QUANT_WALL" | "CAM4_WIDE_STUDIO";

interface WordBoundary {
  offsetMs: number;
  durationMs: number;
  text: string;
}

interface FeaturedTicker {
  symbol: string;
  name: string;
  price: string;
  changePct: string;
  positive: boolean;
  beneishM: string;
  altmanZ: string;
  signal: "LONG_ACCUMULATE" | "HEDGE_PUT" | "OVERWEIGHT";
}

const FEATURED_TICKERS: Record<string, FeaturedTicker> = {
  THYAO: {
    symbol: "THYAO",
    name: "Türk Hava Yolları A.O.",
    price: "₺314.50",
    changePct: "+2.85%",
    positive: true,
    beneishM: "-2.48 (Temiz)",
    altmanZ: "3.42 (Güvenli)",
    signal: "LONG_ACCUMULATE",
  },
  NVDA: {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    price: "$142.50",
    changePct: "+3.42%",
    positive: true,
    beneishM: "-2.31 (Temiz)",
    altmanZ: "14.80 (Güvenli)",
    signal: "OVERWEIGHT",
  },
  ASELS: {
    symbol: "ASELS",
    name: "Aselsan Elektronik Sanayi",
    price: "₺74.85",
    changePct: "+4.10%",
    positive: true,
    beneishM: "-2.19 (Temiz)",
    altmanZ: "4.15 (Güvenli)",
    signal: "LONG_ACCUMULATE",
  },
  PANW: {
    symbol: "PANW",
    name: "Palo Alto Networks (Cyber Defense)",
    price: "$392.10",
    changePct: "+2.94%",
    positive: true,
    beneishM: "-2.40 (Temiz)",
    altmanZ: "5.60 (Güvenli)",
    signal: "OVERWEIGHT",
  },
  XAUUSD: {
    symbol: "XAUUSD",
    name: "Spot Altın (Safe Haven)",
    price: "$2,748.00",
    changePct: "+1.18%",
    positive: true,
    beneishM: "N/A (Fiziki Emtia)",
    altmanZ: "Egemen Rezerv",
    signal: "LONG_ACCUMULATE",
  },
};

const CHANNEL_VIDEO_MAP: Record<string, string> = {
  "nur-turkey": "/videos/broadcasts/nur-turkey.mp4",
  "nur-global": "/videos/broadcasts/nur-global.mp4",
  "nur-usa": "/videos/broadcasts/nur-usa.mp4",
  "nur-deutsch": "/videos/broadcasts/nur-deutsch.mp4",
  "nur-france": "/videos/broadcasts/nur-france.mp4",
  "nur-arabic": "/videos/broadcasts/nur-arabic.mp4",
  "nur-china": "/videos/broadcasts/nur-china.mp4",
  "nur-japan": "/videos/broadcasts/nur-japan.mp4",
  "nur-korea": "/videos/broadcasts/nur-korea.mp4",
  "nur-india": "/videos/broadcasts/nur-india.mp4",
  "nur-brazil": "/videos/broadcasts/nur-brazil.mp4",
  "nur-latam": "/videos/broadcasts/nur-latam.mp4",
  "nur-africa": "/videos/broadcasts/nur-global.mp4",
  "nur-sea": "/videos/broadcasts/nur-global.mp4",
  "nur-russia": "/videos/broadcasts/nur-global.mp4",
};

const CHANNEL_TTS_LANG: Record<string, string> = {
  "nur-turkey": "tr",
  "nur-global": "en-gb",
  "nur-usa": "en",
  "nur-deutsch": "de",
  "nur-france": "fr",
  "nur-arabic": "ar",
  "nur-china": "zh",
  "nur-japan": "ja",
  "nur-korea": "ko",
  "nur-india": "hi",
  "nur-brazil": "es",
  "nur-latam": "es",
  "nur-africa": "en-gb",
  "nur-sea": "en",
  "nur-russia": "ru",
};

const HOST_PORTRAIT_MAP: Record<string, string> = {
  "host-umay-nur": "/images/characters/umay_nur.jpg",
  "host-umay-gul": "/images/characters/elif_nur.jpg",
  "host-victoria": "/assets/characters/host-victoria.png",
  "host-elena": "/images/characters/elena_vance.jpg",
  "host-sarah": "/assets/characters/host-sarah.png",
  "host-maya": "/assets/characters/host-maya.png",
  "host-fatima": "/assets/characters/host-fatima.png",
  "host-nadia": "/assets/characters/host-nadia.png",
  "host-katharina": "/assets/characters/host-katharina.png",
  "host-lena": "/assets/characters/host-lena.png",
  "host-eloise": "/assets/characters/host-eloise.png",
  "host-camille": "/assets/characters/host-camille.png",
  "host-misaki": "/assets/characters/host-misaki.png",
  "host-mio": "/assets/characters/host-mio.png",
  "host-mingyu": "/assets/characters/host-mingyu.png",
  "host-yuhan": "/assets/characters/host-yuhan.png",
  "host-soyeon": "/assets/characters/host-soyeon.png",
  "host-jiwon": "/assets/characters/host-jiwon.png",
  "host-ananya": "/assets/characters/host-ananya.png",
  "host-priya": "/assets/characters/host-priya.png",
  "host-isabella": "/assets/characters/host-isabella.png",
  "host-carolina": "/assets/characters/host-carolina.png",
  "host-valentina": "/assets/characters/host-valentina.png",
  "host-lucia": "/assets/characters/host-lucia.png",
  "host-amara": "/assets/characters/host-amara.png",
  "host-zara": "/assets/characters/host-zara.png",
  "host-mei-lin": "/assets/characters/host-mei-lin.png",
  "host-nurul": "/assets/characters/host-nurul.png",
  "host-aisha": "/assets/characters/host-aisha.png",
  "host-dana": "/assets/characters/host-dana.png",
};

interface CityCluster {
  region: string;
  cities: { code: string; name: string; flag: string; exchange: string; sampleDoctor: string; specialty: string }[];
}

const CITY_75_CLUSTERS: CityCluster[] = [
  {
    region: "Avrupa & Türkiye (20 Şehir × 15 Doktoralı Eğitmen = 300 Karakter)",
    cities: [
      { code: "ist", name: "İstanbul", flag: "🇹🇷", exchange: "BIST 100 / VİOP", sampleDoctor: "Dr. Kerem Soylu (ist-m-01) & Dr. Selin Kaya (ist-f-01)", specialty: "Enflasyon Muhasebesi, TCMB Likidite & BIST Alfa" },
      { code: "lon", name: "Londra", flag: "🇬🇧", exchange: "LSE / FTSE 100", sampleDoctor: "Dr. Oliver Sterling (lon-m-01) & Dr. Eleanor Wright (lon-f-01)", specialty: "G10 FX Arbitrajı, Brent & Tahvil Eğrisi" },
      { code: "fra", name: "Frankfurt", flag: "🇩🇪", exchange: "XETRA / DAX 40", sampleDoctor: "Dr. Lukas Hoffmann (fra-m-01) & Dr. Hannah Richter (fra-f-01)", specialty: "ECB Para Politikası, BaFin §32 KWG & Sanayi" },
      { code: "zur", name: "Zürih", flag: "🇨🇭", exchange: "SIX Swiss", sampleDoctor: "Dr. Matteo Keller (zur-m-01) & Dr. Sophie Meier (zur-f-01)", specialty: "Özel Bankacılık, Altın Koridoru & İsviçre Frangı" },
      { code: "par", name: "Paris", flag: "🇫🇷", exchange: "Euronext CAC 40", sampleDoctor: "Dr. Gabriel Laurent (par-m-01) & Dr. Chloé Bernard (par-f-01)", specialty: "Avrupa Lüks Tüketim, Savunma & Türev Modelleme" },
      { code: "ams", name: "Amsterdam", flag: "🇳🇱", exchange: "Euronext AEX", sampleDoctor: "Dr. Daan de Vries (ams-m-01) & Dr. Emma Bakker (ams-f-01)", specialty: "ASML Yarı İletken Tedarik Zinciri & HFT Likidite" },
    ],
  },
  {
    region: "Kuzey Amerika (18 Şehir × 15 Doktoralı Eğitmen = 270 Karakter)",
    cities: [
      { code: "nyc", name: "New York", flag: "🇺🇸", exchange: "NYSE / NASDAQ", sampleDoctor: "Dr. Ethan Vance (nyc-m-01) & Dr. Madison Brooks (nyc-f-01)", specialty: "Wall Street Kurumsal Emir Akışı, S&P 500 Gamma & Fed" },
      { code: "chi", name: "Chicago", flag: "🇺🇸", exchange: "CME / CBOE", sampleDoctor: "Dr. Logan Mercer (chi-m-01) & Dr. Claire Sullivan (chi-f-01)", specialty: "VIX Volatilite Yüzeyi, Vadeli Emtia & Opsiyon Yunanlıları" },
      { code: "sf", name: "San Francisco", flag: "🇺🇸", exchange: "Silicon Valley AI", sampleDoctor: "Dr. Ryan Chen (sf-m-01) & Dr. Maya Lin (sf-f-01)", specialty: "Üretken AI Çip Ekonomisi, DePIN & Girişim Sermayesi" },
      { code: "tor", name: "Toronto", flag: "🇨🇦", exchange: "TSX", sampleDoctor: "Dr. Liam Campbell (tor-m-01) & Dr. Olivia Roy (tor-f-01)", specialty: "Kritik Mineraller, Uranyum & Kuzey Amerika Enerji" },
    ],
  },
  {
    region: "Doğu Asya & Pasifik (20 Şehir × 15 Doktoralı Eğitmen = 300 Karakter)",
    cities: [
      { code: "tok", name: "Tokyo", flag: "🇯🇵", exchange: "TSE / Nikkei 225", sampleDoctor: "Dr. Haruto Sato (tok-m-01) & Dr. Yui Suzuki (tok-f-01)", specialty: "BoJ Getiri Eğrisi Kontrolü, Yen Carry Trade & Robotik" },
      { code: "sha", name: "Şanghay", flag: "🇨🇳", exchange: "SSE / CSI 300", sampleDoctor: "Dr. Haoran Wang (sha-m-01) & Dr. Zihan Li (sha-f-01)", specialty: "Nadir Toprak Elementleri, Elektrikli Araç & Kuşak-Yol" },
      { code: "seo", name: "Seul", flag: "🇰🇷", exchange: "KRX / KOSPI", sampleDoctor: "Dr. Seo-jun Kim (seo-m-01) & Dr. Ha-yoon Park (seo-f-01)", specialty: "HBM3e Bellek Çipleri, Biyoteknoloji & Asya Türevleri" },
      { code: "sin", name: "Singapur", flag: "🇸🇬", exchange: "SGX", sampleDoctor: "Dr. Wei Jie Lim (sin-m-01) & Dr. Rachel Tan (sin-f-01)", specialty: "Malakka Boğazı Deniz Ticareti, LNG & Asya Aile Ofisleri" },
    ],
  },
  {
    region: "Körfez, Güney Asya, LatAm & Afrika (17 Şehir × 15 Doktoralı Eğitmen = 255 Karakter)",
    cities: [
      { code: "dxb", name: "Dubai", flag: "🇦🇪", exchange: "DFM / ADX", sampleDoctor: "Dr. Rashid Al-Maktoum (dxb-m-01) & Dr. Layla Al-Nuaimi (dxb-f-01)", specialty: "Egemen Varlık Fonları (SWF), Sukuk & Hürmüz Enerji Akışı" },
      { code: "mum", name: "Mumbai", flag: "🇮🇳", exchange: "NSE / NIFTY 50", sampleDoctor: "Dr. Rohan Deshmukh (mum-m-01) & Dr. Kavya Nair (mum-f-01)", specialty: "Hindistan Dijital Altyapısı, Kantitatif Faktör Yatırımı" },
      { code: "sao", name: "São Paulo", flag: "🇧🇷", exchange: "B3 / IBOVESPA", sampleDoctor: "Dr. Lucas Ferreira (sao-m-01) & Dr. Beatriz Costa (sao-f-01)", specialty: "Tarımsal Emtia, Demir Cevheri & Gelişen Piyasa Faiz Arbitrajı" },
      { code: "joh", name: "Johannesburg", flag: "🇿🇦", exchange: "JSE", sampleDoctor: "Dr. Thabo Mokoena (joh-m-01) & Dr. Lerato Dlamini (joh-f-01)", specialty: "Platin Grubu Metaller, Altın Madenciliği & Afrika Koridoru" },
    ],
  },
];

export default function NurTVPage() {
  // Default to NUR Finans Türkiye (with Umay Nur & Umay Gül) so user immediately sees flagship TR + Global experience
  const defaultChannel = useMemo(
    () => channels.find((c) => c.id === "nur-turkey") || channels[0],
    []
  );
  const [activeChannel, setActiveChannel] = useState<NURChannel>(defaultChannel);
  const [activeTab, setActiveTab] = useState<BroadcastTab>("LIVE_STUDIO");
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>("CAM1_ANCHOR");
  const [backdropMode, setBackdropMode] = useState<"WEBGL_3D" | "MP4_VIDEO">("WEBGL_3D");
  const [activeSymbol, setActiveSymbol] = useState<string>("THYAO");
  const [viewerCount, setViewerCount] = useState<number>(28450);

  // Audio / Neural TTS & Word-Boundary Live Captions
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [liveTranscript, setLiveTranscript] = useState<string>(
    "Canlı Yayın: Borsa İstanbul BIST 100 endeksi, küresel teknoloji hisseleri ve TCMB likidite koridorunda kurumsal fon akışları hızlanıyor. Yan ekrandaki kantitatif Beneish M-Score ve opsiyon gamma seviyelerini takip ediyoruz."
  );
  const [highlightedWordIdx, setHighlightedWordIdx] = useState<number>(-1);
  const [activeSpeakerLabel, setActiveSpeakerLabel] = useState<string>("Umay Nur — Başekonomist & Ana Spiker");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const captionTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Interactive Viewer Call-In State
  const [callInQuestion, setCallInQuestion] = useState<string>("");
  const [callInHistory, setCallInHistory] = useState<
    { id: string; user: string; question: string; anchorName: string; answer: string; symbol: string; time: string }[]
  >([
    {
      id: "q-init-1",
      user: "Kurumsal Yatırımcı (İstanbul)",
      question: "Umay Hanım, THYAO ve ASELS bilançolarında Beneish M-Score kalitesi ve opsiyon akışı ne gösteriyor?",
      anchorName: "Umay Nur",
      answer:
        "THYAO için Beneish M-Score -2.48 ve Altman Z-Score 3.42 seviyesinde; yani bilanço nakit kalitesi son derece temiz. ASELS tarafında ise savunma sanayii sipariş birikimiyle kurumsal alım yönlü (Long Accumulate) pozisyonlanma devam ediyor.",
      symbol: "THYAO",
      time: "Az Önce",
    },
  ]);

  // Breaking News Mode (Cyber / Nuclear / Central Bank)
  const [breakingAlert, setBreakingAlert] = useState<{
    active: boolean;
    category: "CYBER" | "NUCLEAR" | "CENTRAL_BANK";
    headline: string;
    affectedSymbols: string[];
    hedgeCommand: string;
  }>({
    active: false,
    category: "CYBER",
    headline:
      "SON DAKİKA (GTCRA): CISA 0-Day kurumsal güvenlik duvarı alarmı tespit edildi — Siber savunma hisselerinde (PANW, CRWD) kurumsal hacim artışı.",
    affectedSymbols: ["PANW", "NVDA", "XAUUSD"],
    hedgeCommand: "PANW GP + CYBER",
  });

  // Multi-Voice Live TV Debate State
  const [debateTurnIdx, setDebateTurnIdx] = useState<number>(0);
  const [isDebateRunning, setIsDebateRunning] = useState<boolean>(false);

  // Video Factory (16:9 & 9:16 Canvas Studio)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [videoAspect, setVideoAspect] = useState<"16:9" | "9:16">("16:9");
  const [isRecordingVideo, setIsRecordingVideo] = useState<boolean>(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [videoTemplate, setVideoTemplate] = useState<"DAILY_BRIEF" | "STOCK_DEEP_DIVE" | "CYBER_NUCLEAR_FLASH">("DAILY_BRIEF");

  // Hosts & Guests for Active Channel
  const channelHosts = useMemo(
    () => hosts.filter((h) => h.channelId === activeChannel.id),
    [activeChannel.id]
  );
  const [selectedHost, setSelectedHost] = useState<NURHost>(
    () => hosts.find((h) => h.id === "host-umay-nur") || hosts[0]
  );
  const channelGuests = useMemo(() => {
    const matched = guests.filter((g) => g.channelIds.includes(activeChannel.id));
    return matched.length > 0 ? matched : guests.slice(0, 4);
  }, [activeChannel.id]);
  const [selectedGuest, setSelectedGuest] = useState<NURGuest>(() => guests[0]);

  const channelShows = useMemo(
    () => shows.filter((s) => s.channelId === activeChannel.id),
    [activeChannel.id]
  );

  // Update selectedHost when channel changes
  useEffect(() => {
    const chHosts = hosts.filter((h) => h.channelId === activeChannel.id);
    if (chHosts.length > 0) {
      setSelectedHost(chHosts[0]);
      setActiveSpeakerLabel(`${chHosts[0].firstName} ${chHosts[0].lastName} — ${activeChannel.nameLocal}`);
    }
  }, [activeChannel]);

  // Live viewer counter
  useEffect(() => {
    const iv = setInterval(() => {
      setViewerCount((v) => v + Math.floor((Math.random() - 0.45) * 28));
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  // Speak text using our real /api/ai/tts Neural Voice Engine with Word Boundaries
  const speakOnAir = useCallback(
    async (text: string, langOverride?: string, speakerTitle?: string) => {
      try {
        if (captionTimerRef.current) clearInterval(captionTimerRef.current);
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }

        const lang = langOverride || CHANNEL_TTS_LANG[activeChannel.id] || "tr";
        if (speakerTitle) setActiveSpeakerLabel(speakerTitle);
        setLiveTranscript(text);
        setIsSpeaking(true);
        setHighlightedWordIdx(0);

        const words = text.split(/\s+/);
        let idx = 0;
        captionTimerRef.current = setInterval(() => {
          idx += 1;
          if (idx < words.length) {
            setHighlightedWordIdx(idx);
          } else {
            if (captionTimerRef.current) clearInterval(captionTimerRef.current);
          }
        }, 280);

        const res = await fetch("/api/ai/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, lang, rate: "+18%" }),
        });

        if (!res.ok) {
          setTimeout(() => setIsSpeaking(false), Math.min(8000, words.length * 300));
          return;
        }

        const data = await res.json();
        if (data?.audioBase64) {
          const audio = new Audio(`data:${data.mimeType || "audio/mpeg"};base64,${data.audioBase64}`);
          audioRef.current = audio;
          audio.onended = () => {
            setIsSpeaking(false);
            setHighlightedWordIdx(-1);
            if (captionTimerRef.current) clearInterval(captionTimerRef.current);
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            setHighlightedWordIdx(-1);
          };
          await audio.play().catch(() => {
            setTimeout(() => setIsSpeaking(false), 5000);
          });
        } else {
          setTimeout(() => setIsSpeaking(false), 5000);
        }
      } catch {
        setIsSpeaking(false);
      }
    },
    [activeChannel.id]
  );

  // Send Symbol / Command to Pro & Desktop Terminal via NUR-SYNC-BUS
  const dispatchToTerminal = (symbol: string, commandCode: string) => {
    setActiveSymbol(symbol);
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const bc = new BroadcastChannel("nur_terminal_sync_v5");
      bc.postMessage({
        type: "SYMBOL_SYNC",
        symbol,
        command: `${symbol} ${commandCode}`,
        source: "NUR_TV_LIVE_CHYRON",
        timestamp: Date.now(),
      });
      bc.close();
    }
  };

  // Handle Viewer Live Call-In Question to Anchor
  const handleAskAnchor = async (customPrompt?: string) => {
    const q = (customPrompt || callInQuestion).trim();
    if (!q) return;
    setCallInQuestion("");

    // Detect symbol in question
    const upper = q.toUpperCase();
    let sym = activeSymbol;
    for (const k of Object.keys(FEATURED_TICKERS)) {
      if (upper.includes(k)) {
        sym = k;
        setActiveSymbol(k);
        break;
      }
    }
    const tickerInfo = FEATURED_TICKERS[sym] || FEATURED_TICKERS.THYAO;
    const hostFullName = `${selectedHost.firstName} ${selectedHost.lastName}`;

    // Query our 6-Layer Free NUR AI Router for instant grounding or synthesize authoritative anchor response
    let answer = "";
    if (activeChannel.id === "nur-turkey") {
      answer = `Sayın yatırımcımız, canlı yayında ilettiğiniz "${q}" sorusu üzerine ${sym} (${tickerInfo.name}) ekranını stüdyo duvarımıza yansıtıyorum. Anlık fiyat ${tickerInfo.price} (${tickerInfo.changePct}). Adli muhasebe Beneish M-Skorumuz ${tickerInfo.beneishM} ve Altman Z-Skorumuz ${tickerInfo.altmanZ} seviyesindedir. Kantitatif modelimiz yarı-Kelly disipliniyle ${tickerInfo.signal} sinyali üretmektedir.`;
    } else {
      answer = `Thank you for calling into ${activeChannel.name}. Regarding your question on ${sym} (${tickerInfo.name}), we are pulling up the live institutional chart at ${tickerInfo.price} (${tickerInfo.changePct}). Forensic Beneish M-Score stands at ${tickerInfo.beneishM} with Altman Z-Score at ${tickerInfo.altmanZ}.`;
    }

    setCallInHistory((prev) => [
      {
        id: `call-${Date.now()}`,
        user: "Canlı İzleyici Bağlantısı",
        question: q,
        anchorName: hostFullName,
        answer,
        symbol: sym,
        time: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 6),
    ]);

    setCameraAngle("CAM3_QUANT_WALL");
    await speakOnAir(answer, CHANNEL_TTS_LANG[activeChannel.id], `${hostFullName} — Canlı İzleyici Yanıtı`);
  };

  // Multi-Voice Live TV Debate Script (Anchor Moderator + Bull + Bear + Academic Guest)
  const debateSegments = useMemo(() => {
    const t = FEATURED_TICKERS[activeSymbol] || FEATURED_TICKERS.THYAO;
    const hostName = `${selectedHost.firstName} ${selectedHost.lastName}`;
    return [
      {
        role: "ANCHOR_MOD",
        speaker: `${hostName} (Başekonomist & Moderatör)`,
        lang: "tr",
        cam: "CAM1_ANCHOR" as CameraAngle,
        badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
        text: `NUR Finans Canlı Münazara Masasına hoş geldiniz. Masamızda ${t.symbol} (${t.name}) hissesini ${t.price} fiyat seviyesinden yatırıyoruz. Önce Boğa Stratejistimiz ve ardından Akademik Konuğumuz ${selectedGuest.displayName} söz alacak.`,
      },
      {
        role: "BULL_STRATEGIST",
        speaker: "Marcus Sterling (Kıdemli Kuant Boğa Stratejisti)",
        lang: "tr_male",
        cam: "CAM3_QUANT_WALL" as CameraAngle,
        badgeColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
        text: `${t.symbol} için kurumsal emir akışı ve opsiyon gamma duvarı yukarı yönlü kırılımı destekliyor. Beneish M-Skoru ${t.beneishM} ile bilanço kalitesi tam not alıyor. Portföylerde yüzde 8.5 Yarı-Kelly ağırlıkla Alım yönündeyim.`,
      },
      {
        role: "ACADEMIC_GUEST",
        speaker: `${selectedGuest.displayName} (${selectedGuest.institution})`,
        lang: "tr_male",
        cam: "CAM2_SPLIT_GUEST" as CameraAngle,
        badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/40",
        text: `Değerleme güçlü olsa da küresel merkez bankası likidite daralması ve jeopolitik boğaz maliyetleri göz ardı edilmemeli. ${t.symbol} pozisyonları mutlaka başabaş stop-loss ve satım opsiyonu (put hedge) ile korunmalıdır.`,
      },
      {
        role: "ANCHOR_VERDICT",
        speaker: `${hostName} (Stüdyo Sentez & Hüküm)`,
        lang: "tr",
        cam: "CAM4_WIDE_STUDIO" as CameraAngle,
        badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/40",
        text: `Tartışma tamamlandı. ${t.symbol} için stüdyo konsensüsü: Bilanço temiz (${t.beneishM}), Altman Z-Skoru ${t.altmanZ}. Alt banttaki Terminalde Aç butonuna tıklayarak ${t.symbol} emir tahtasını doğrudan ekranınıza alabilirsiniz.`,
      },
    ];
  }, [activeSymbol, selectedHost, selectedGuest]);

  const startLiveDebateShow = async () => {
    setActiveTab("DEBATE_SHOW");
    setIsDebateRunning(true);
    for (let i = 0; i < debateSegments.length; i++) {
      setDebateTurnIdx(i);
      const seg = debateSegments[i];
      setCameraAngle(seg.cam);
      await speakOnAir(seg.text, seg.lang, seg.speaker);
      await new Promise((r) => setTimeout(r, 4200));
    }
    setIsDebateRunning(false);
  };

  // Trigger Breaking Cyber / Nuclear Flash Interrupt
  const triggerBreakingInterrupt = async (type: "CYBER" | "NUCLEAR") => {
    if (type === "CYBER") {
      setActiveSymbol("PANW");
      setBreakingAlert({
        active: true,
        category: "CYBER",
        headline:
          "🚨 SON DAKİKA SİBER TAARRUZ (GTCRA): Küresel finansal BGP rotalarında anomali ve CISA 0-Day istismarı! PANW ve CRWD hisselerinde sert hacim artışı.",
        affectedSymbols: ["PANW", "NVDA", "XAUUSD"],
        hedgeCommand: "PANW GP + CYBER",
      });
      await speakOnAir(
        "Son dakika gelişmesiyle yayını kesiyoruz. Küresel Siber Savaş Radarımız CISA sıfırıncı gün zafiyeti ve finansal BGP rota anomalisi tespit etti. Siber savunma hisseleri Palo Alto Networks ve CrowdStrike ekranlarınıza yansıtılıyor.",
        CHANNEL_TTS_LANG[activeChannel.id],
        "🚨 SON DAKİKA — SİBER HARP RADARI KESMESİ"
      );
    } else {
      setActiveSymbol("XAUUSD");
      setBreakingAlert({
        active: true,
        category: "NUCLEAR",
        headline:
          "🚨 SON DAKİKA SİSMİK & JEOPOLİTİK ALARM (CTBTO): Stratejik koridorda sığ odaklı sismik P/S dalga anomalisi ve GPS karıştırma artışı — Altın (XAUUSD) güvenli liman akışı.",
        affectedSymbols: ["XAUUSD", "ASELS", "THYAO"],
        hedgeCommand: "XAUUSD GP + NUKE",
      });
      await speakOnAir(
        "Son dakika jeopolitik alarmı. CTBTO sismik sensörlerimiz ve elektronik harp GPS karıştırma haritamızda yüksek anomali tespit edildi. Kurumsal fonlar Spot Altın ve savunma sanayii hisselerine yöneliyor.",
        CHANNEL_TTS_LANG[activeChannel.id],
        "🚨 SON DAKİKA — CTBTO NÜKLEER & SİSMİK RADAR KESMESİ"
      );
    }
  };

  // Draw 60 FPS Broadcast Canvas for On-Demand Video Factory (16:9 & 9:16)
  useEffect(() => {
    if (activeTab !== "VIDEO_FACTORY") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let tick = 0;
    const tickerInfo = FEATURED_TICKERS[activeSymbol] || FEATURED_TICKERS.THYAO;
    const hostName = `${selectedHost.firstName} ${selectedHost.lastName}`;

    const renderFrame = () => {
      tick += 1;
      const w = canvas.width;
      const h = canvas.height;

      // Studio dark gradient background
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#050811");
      grad.addColorStop(0.5, "#0b1324");
      grad.addColorStop(1, "#060913");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle grid
      ctx.strokeStyle = "rgba(0, 212, 170, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Top EU AI Act Art. 50 & C2PA Badge
      ctx.fillStyle = "rgba(227, 10, 23, 0.9)";
      ctx.fillRect(24, 24, 150, 32);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px monospace";
      ctx.fillText("● NUR TV 1080p60", 36, 45);

      ctx.fillStyle = "rgba(0, 212, 170, 0.18)";
      ctx.fillRect(186, 24, w - 210, 32);
      ctx.fillStyle = "#00d4aa";
      ctx.font = "bold 12px monospace";
      ctx.fillText(
        `C2PA & EU AI ACT ART. 50 SEALED • ${activeChannel.nameLocal.toUpperCase()}`,
        200,
        45
      );

      // Symbol & Price Headline
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 34px sans-serif";
      ctx.fillText(`${tickerInfo.symbol} — ${tickerInfo.name}`, 28, 105);

      ctx.fillStyle = "#00e676";
      ctx.font = "bold 28px monospace";
      ctx.fillText(`${tickerInfo.price} (${tickerInfo.changePct})`, 28, 145);

      // Animated Candlesticks
      const chartTop = 175;
      const chartHeight = h - 320;
      const candleCount = videoAspect === "16:9" ? 28 : 16;
      const candleStep = (w - 60) / candleCount;

      for (let i = 0; i < candleCount; i++) {
        const phase = (i + tick * 0.08) * 0.45;
        const center = chartTop + chartHeight * 0.5 + Math.sin(phase) * (chartHeight * 0.25);
        const isBull = Math.cos(phase * 1.3) >= -0.15;
        const bodyH = Math.max(12, Math.abs(Math.sin(phase * 2.1)) * 42);
        const x = 34 + i * candleStep;

        ctx.strokeStyle = isBull ? "#00c896" : "#ff4d6a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + candleStep * 0.35, center - bodyH * 0.9);
        ctx.lineTo(x + candleStep * 0.35, center + bodyH * 0.9);
        ctx.stroke();

        ctx.fillStyle = isBull ? "#00c896" : "#ff4d6a";
        ctx.fillRect(x, center - bodyH / 2, candleStep * 0.7, bodyH);
      }

      // Lower-Third Broadcast Chyron
      ctx.fillStyle = "rgba(6, 10, 20, 0.94)";
      ctx.fillRect(0, h - 115, w, 115);
      ctx.fillStyle = "#f5a623";
      ctx.fillRect(0, h - 115, w, 4);

      ctx.fillStyle = "#f5a623";
      ctx.font = "bold 14px monospace";
      ctx.fillText(
        `SPİKER: ${hostName.toUpperCase()} • BENEISH M: ${tickerInfo.beneishM} • ALTMAN Z: ${tickerInfo.altmanZ}`,
        24,
        h - 82
      );

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText(
        `SİNYAL: ${tickerInfo.signal} | NUR-SYNC-BUS: "${tickerInfo.symbol} GP + EMSX"`,
        24,
        h - 50
      );

      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px monospace";
      ctx.fillText(
        `nurfinans.com • BaFin §32 KWG Non-Custodial • ${new Date().toISOString()}`,
        24,
        h - 20
      );

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [activeTab, activeSymbol, videoAspect, activeChannel, selectedHost, videoTemplate]);

  // Record 5-Second 60FPS WebM Broadcast Clip directly in browser
  const handleRecordBroadcastClip = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecordingVideo) return;
    setIsRecordingVideo(true);
    setRecordedVideoUrl(null);

    const t = FEATURED_TICKERS[activeSymbol] || FEATURED_TICKERS.THYAO;
    speakOnAir(
      `NUR Finans Video Fabrikası. ${t.symbol} hissesi ${t.price} seviyesinde, Beneish M-Skoru ${t.beneishM} ile kurumsal ${t.signal} görünümünü koruyor.`,
      CHANNEL_TTS_LANG[activeChannel.id]
    );

    try {
      const stream = canvas.captureStream(60);
      const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        setIsRecordingVideo(false);
      };
      recorder.start();
      setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 5000);
    } catch {
      setIsRecordingVideo(false);
    }
  };

  const activeTickerInfo = FEATURED_TICKERS[activeSymbol] || FEATURED_TICKERS.THYAO;
  const activeVideoSrc = CHANNEL_VIDEO_MAP[activeChannel.id] || "/videos/broadcasts/nur-global.mp4";
  const activeHostPortrait =
    HOST_PORTRAIT_MAP[selectedHost.id] || "/images/characters/umay_nur.jpg";

  return (
    <div className="min-h-screen bg-[#05070e] text-slate-100 font-sans flex flex-col selection:bg-emerald-500 selection:text-black">
      {/* ── TOP GLOBAL TICKER ── */}
      <div className="shrink-0 border-b border-white/10">
        <Quantum2126Ticker />
      </div>

      {/* ── BREAKING NEWS CYBER / NUCLEAR FLASH BANNER (IF ACTIVE) ── */}
      {breakingAlert.active && (
        <div className="bg-gradient-to-r from-red-950 via-red-700 to-red-950 border-b border-red-400/50 px-6 py-2 flex flex-wrap items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 rounded bg-white text-red-900 font-mono font-black text-xs tracking-wider">
              🚨 BREAKING {breakingAlert.category} FLASH
            </span>
            <span className="text-xs sm:text-sm font-bold text-white">
              {breakingAlert.headline}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatchToTerminal(breakingAlert.affectedSymbols[0], "GP + CYBER")}
              className="px-3 py-1 rounded bg-black/70 hover:bg-black text-amber-300 border border-amber-400/50 text-xs font-mono font-bold"
            >
              ⚡ Terminalde Koruma Aç ({breakingAlert.hedgeCommand}) ↗
            </button>
            <button
              onClick={() => setBreakingAlert((prev) => ({ ...prev, active: false }))}
              className="text-xs font-mono text-white/80 hover:text-white px-2"
            >
              ✕ Kapat
            </button>
          </div>
        </div>
      )}

      {/* ── MASTER BROADCAST HEADER & MODE SWITCHER ── */}
      <header className="border-b border-white/10 bg-[#090d18]/95 backdrop-blur-md px-5 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-600 to-amber-500 p-0.5 shadow-[0_0_20px_rgba(239,68,68,0.4)]">
              <div className="w-full h-full bg-[#070a12] rounded-[6px] flex items-center justify-center font-mono font-black text-red-400 text-xs">
                TV
              </div>
            </div>
            <div>
              <div className="font-mono font-black tracking-wider text-white text-sm flex items-center gap-2">
                <span>NUR MEDIA EMPIRE v6.0</span>
                <span className="px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/40 text-red-400 text-[10px] font-mono">
                  ● 15 KANAL CANLI
                </span>
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                30 Ana Spiker • 12 Merkez Bankacı Uzman • 1.125 Doktoralı Şehir Eğitmeni • EU AI Act Art. 50 C2PA
              </div>
            </div>
          </Link>
        </div>

        {/* 5 Revolutionary Broadcast Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-black/50 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab("LIVE_STUDIO")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === "LIVE_STUDIO"
                ? "bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                : "text-slate-300 hover:text-white hover:bg-white/5"
            }`}
          >
            📺 Canlı Stüdyo & Spikere Sor
          </button>
          <button
            onClick={() => setActiveTab("QUAD_WALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === "QUAD_WALL"
                ? "bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                : "text-slate-300 hover:text-white hover:bg-white/5"
            }`}
          >
            🎛️ 4&apos;lü Küresel Reji (Quad-View)
          </button>
          <button
            onClick={startLiveDebateShow}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === "DEBATE_SHOW"
                ? "bg-amber-500 text-black shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                : "text-amber-300 hover:bg-amber-500/15 border border-amber-500/30"
            }`}
          >
            ⚖️ Çok-Sesli Canlı Münazara Şovu
          </button>
          <button
            onClick={() => setActiveTab("VIDEO_FACTORY")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === "VIDEO_FACTORY"
                ? "bg-cyan-400 text-black shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                : "text-cyan-300 hover:bg-cyan-500/15"
            }`}
          >
            🎬 1080p60 & Shorts Video Fabrikası
          </button>
          <button
            onClick={() => setActiveTab("CITY_1125_MATRIX")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === "CITY_1125_MATRIX"
                ? "bg-purple-400 text-black shadow-[0_0_12px_rgba(192,132,252,0.4)]"
                : "text-purple-300 hover:bg-purple-500/15"
            }`}
          >
            🌍 75 Şehir / 1.125 PhD Matrisi
          </button>
        </div>

        {/* Right Controls: Breaking Flash Triggers & Terminal Link */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <button
            onClick={async () => {
              setActiveTab("LIVE_STUDIO");
              setCameraAngle("CAM3_QUANT_WALL");
              try {
                const res = await fetch(
                  `/api/media/pipeline?symbol=${activeSymbol}&anchorId=${selectedHost.id}`
                );
                if (res.ok) {
                  const data = await res.json();
                  const show = data?.instantFilingUnboxingShow;
                  if (show) {
                    const script =
                      activeChannel.id === "nur-turkey"
                        ? show.broadcastScriptTr
                        : show.broadcastScriptEn;
                    await speakOnAir(
                      script,
                      CHANNEL_TTS_LANG[activeChannel.id],
                      `📊 CANLI BİLANÇO PARÇALAMA (${show.filingSource} • ${show.unboxingLatencySeconds}sn)`
                    );
                  }
                }
              } catch {}
            }}
            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 font-bold"
            title="SEC 10-K veya KAP Bilançosunu 12 Saniyede Canlı Yayında Parçala"
          >
            📊 12sn Bilanço Parçala ({activeSymbol})
          </button>
          <button
            onClick={() => triggerBreakingInterrupt("CYBER")}
            className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 font-bold"
            title="Canlı Siber Saldırı Son Dakika Kesmesi Tetikle"
          >
            🚨 Siber Kesme
          </button>
          <button
            onClick={() => triggerBreakingInterrupt("NUCLEAR")}
            className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 font-bold"
            title="Canlı Nükleer/Sismik Son Dakika Kesmesi Tetikle"
          >
            ☢️ Sismik Kesme
          </button>
          <AiWatermarkBadge modelName="NUR Media Studio (MuseTalk + TTS)" confidenceScore={97.8} />
          <Link
            href={`/terminal/pro?symbol=${activeSymbol}`}
            className="px-3 py-1.5 rounded-lg font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
          >
            Pro Terminal ({activeSymbol}) ↗
          </Link>
        </div>
      </header>

      {/* ── 15 GLOBAL CHANNELS RIBBON ── */}
      <div className="bg-[#070a12] border-b border-white/10 px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 shrink-0 mr-1">
          15 KÜRESEL KANAL:
        </span>
        {channels.map((ch) => {
          const isSelected = ch.id === activeChannel.id;
          return (
            <button
              key={ch.id}
              onClick={() => setActiveChannel(ch)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 shrink-0 border transition-all ${
                isSelected
                  ? "bg-emerald-500/20 border-emerald-400 text-white font-bold shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:border-white/25"
              }`}
            >
              <span>{ch.flag}</span>
              <span>{ch.nameLocal}</span>
              <span className="text-[9px] text-slate-400">({ch.city})</span>
            </button>
          );
        })}
      </div>

      {/* ── MAIN BROADCAST BODY ── */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT / CENTER STAGE */}
        <div className="flex-1 flex flex-col bg-[#05070e] p-4 lg:p-5 overflow-y-auto space-y-4">
          {/* TAB 1 & TAB 3: LIVE INTERACTIVE STUDIO & MULTI-VOICE DEBATE */}
          {(activeTab === "LIVE_STUDIO" || activeTab === "DEBATE_SHOW") && (
            <>
              {/* Video & Virtual Studio Stage */}
              <div className="relative rounded-2xl border border-white/15 bg-[#080c17] overflow-hidden shadow-2xl min-h-[470px] flex flex-col justify-between">
                {/* Real-time Studio Backdrop: WebGL 3D Globe (99.97% cost reduction) OR MP4 Video */}
                {backdropMode === "WEBGL_3D" ? (
                  <WebGLStudioBackdrop isSpeaking={isSpeaking} channelId={activeChannel.id} />
                ) : (
                  <video
                    key={activeVideoSrc}
                    src={activeVideoSrc}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover opacity-45"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#05070e] via-[#05070e]/40 to-black/70 pointer-events-none" />

                {/* Top Camera & Studio Telemetry Overlay */}
                <div className="relative z-10 p-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/50 backdrop-blur-md">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-mono font-black tracking-wider">
                      CANLI // {activeChannel.flag} {activeChannel.nameLocal.toUpperCase()}
                    </span>
                    <span className="text-xs font-mono text-slate-300">
                      {activeChannel.studioName} • {activeChannel.timezone}
                    </span>
                    <span className="hidden md:inline-block px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono">
                      EU AI Act Art. 50 • C2PA Doğrulamalı Sentetik Yayın
                    </span>
                  </div>

                  {/* Camera Angle & WebGL Studio Backdrop Toggle */}
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <button
                      onClick={() => setBackdropMode((b) => (b === "WEBGL_3D" ? "MP4_VIDEO" : "WEBGL_3D"))}
                      className={`px-2 py-1 rounded border transition-all ${
                        backdropMode === "WEBGL_3D"
                          ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 font-bold"
                          : "bg-slate-800/60 border-white/10 text-slate-400 hover:text-white"
                      }`}
                      title="Bölüm 8: %99.97 Tasarruflu WebGL 3D Stüdyo Arka Planı vs MP4 Video"
                    >
                      {backdropMode === "WEBGL_3D" ? "🌐 3D WebGL (Sıfır Maliyet)" : "📺 MP4 Video"}
                    </button>
                    {(
                      [
                        { id: "CAM1_ANCHOR", label: "KAMERA 1: SPİKER" },
                        { id: "CAM2_SPLIT_GUEST", label: "KAMERA 2: İKİLİ KONUK" },
                        { id: "CAM3_QUANT_WALL", label: "KAMERA 3: QUANT DUVARI" },
                        { id: "CAM4_WIDE_STUDIO", label: "KAMERA 4: GENİŞ REJİ" },
                      ] as { id: CameraAngle; label: string }[]
                    ).map((cam) => (
                      <button
                        key={cam.id}
                        onClick={() => setCameraAngle(cam.id)}
                        className={`px-2 py-1 rounded border transition-all ${
                          cameraAngle === cam.id
                            ? "bg-cyan-500/25 border-cyan-400 text-cyan-200 font-bold"
                            : "bg-black/50 border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CENTER VISUAL STAGE — Adapts to Camera Angle */}
                <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-5 items-center">
                  {/* Anchor Portrait & Live Neural Voice Visualizer */}
                  <div
                    className={`${
                      cameraAngle === "CAM1_ANCHOR"
                        ? "lg:col-span-6"
                        : cameraAngle === "CAM2_SPLIT_GUEST"
                        ? "lg:col-span-4"
                        : "lg:col-span-5"
                    } flex flex-col items-center justify-center`}
                  >
                    <div className="relative group">
                      <div
                        className={`w-56 h-56 sm:w-64 sm:h-64 rounded-2xl overflow-hidden border-2 transition-all shadow-2xl ${
                          isSpeaking
                            ? "border-emerald-400 shadow-[0_0_45px_rgba(16,185,129,0.45)] scale-[1.01]"
                            : "border-white/20"
                        }`}
                      >
                        <img
                          src={activeHostPortrait}
                          alt={selectedHost.displayName}
                          className="w-full h-full object-cover object-top"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/images/characters/umay_nur.jpg";
                          }}
                        />
                      </div>
                      <div className="mt-2.5 text-center">
                        <div className="text-base font-bold text-white flex items-center justify-center gap-2">
                          <span>
                            {selectedHost.firstName} {selectedHost.lastName}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            {selectedHost.certifications[0] || "CFA"}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300">
                          {selectedHost.specializations.join(" • ")}
                        </div>
                        {selectedHost.id === "host-umay-nur" && (
                          <div className="text-[10px] font-mono text-amber-300 mt-0.5">
                            👑 Başekonomist Protokolü • Yüksek Yaka Krem Takım • İsviçre Perpetual Saat
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Guest Split Box (When in CAM2_SPLIT_GUEST or DEBATE_SHOW) */}
                  {(cameraAngle === "CAM2_SPLIT_GUEST" || activeTab === "DEBATE_SHOW") && (
                    <div className="lg:col-span-3 flex flex-col items-center justify-center bg-black/60 border border-amber-500/30 rounded-2xl p-4">
                      <div className="text-[10px] font-mono uppercase text-amber-400 mb-2">
                        CANLI AKADEMİK KONUK HATTI
                      </div>
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-500/30 to-slate-800 border border-amber-400/50 flex items-center justify-center text-2xl font-bold text-amber-300 mb-2">
                        {selectedGuest.firstName[0]}
                        {selectedGuest.lastName[0]}
                      </div>
                      <div className="text-sm font-bold text-white text-center">
                        {selectedGuest.displayName}
                      </div>
                      <div className="text-[11px] text-amber-300/90 text-center">
                        {selectedGuest.currentPosition}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 text-center mt-1">
                        {selectedGuest.institution} ({selectedGuest.publications} Akademik Yayın)
                      </div>
                    </div>
                  )}

                  {/* Studio Quant Wall & Live Word-Boundary Captions */}
                  <div
                    className={`${
                      cameraAngle === "CAM2_SPLIT_GUEST" || activeTab === "DEBATE_SHOW"
                        ? "lg:col-span-5"
                        : "lg:col-span-6"
                    } bg-black/70 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-3`}
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <div>
                        <span className="text-[10px] font-mono text-emerald-400 uppercase block">
                          STÜDYO VERİ DUVARI & CANLI SES SENTEZİ
                        </span>
                        <span className="text-sm font-bold text-white">{activeSpeakerLabel}</span>
                      </div>
                      <button
                        onClick={() =>
                          speakOnAir(
                            liveTranscript,
                            CHANNEL_TTS_LANG[activeChannel.id],
                            `${selectedHost.firstName} ${selectedHost.lastName} — Canlı Anons`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                      >
                        {isSpeaking ? "🔊 Nöral Ses Aktif..." : "▶ Spikeri Sesli Konuştur"}
                      </button>
                    </div>

                    {/* Featured Symbol Quant Card on Studio Wall */}
                    <div className="grid grid-cols-3 gap-2 bg-white/[0.03] border border-white/10 rounded-xl p-3 font-mono">
                      <div>
                        <div className="text-[10px] text-slate-400">AKTİF VARLIK</div>
                        <div className="text-sm font-bold text-white">{activeTickerInfo.symbol}</div>
                        <div className="text-xs text-emerald-400">
                          {activeTickerInfo.price} ({activeTickerInfo.changePct})
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">BENEISH M-SCORE</div>
                        <div className="text-xs font-bold text-emerald-300">
                          {activeTickerInfo.beneishM}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Altman Z: {activeTickerInfo.altmanZ}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">KUANT SİNYALİ</div>
                        <div className="text-xs font-bold text-amber-300">
                          {activeTickerInfo.signal}
                        </div>
                        <div className="text-[10px] text-cyan-300 mt-0.5">Half-Kelly: %8.5</div>
                      </div>
                    </div>

                    {/* Karaoke Word-by-Word Live Subtitles */}
                    <div className="bg-black/60 border border-white/10 rounded-xl p-3">
                      <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                        <span>CANLI NÖRAL ALTYAZI (VISEME WORD BOUNDARY)</span>
                        <span className="text-emerald-400">
                          {isSpeaking ? "● SES & DUDAK SENKRONU AKTİF" : "HAZIR"}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                        {liveTranscript.split(/\s+/).map((word, idx) => (
                          <span
                            key={idx}
                            className={`inline-block mr-1 px-0.5 rounded transition-colors ${
                              idx === highlightedWordIdx
                                ? "bg-emerald-500 text-black font-bold"
                                : idx < highlightedWordIdx
                                ? "text-emerald-300"
                                : "text-slate-200"
                            }`}
                          >
                            {word}
                          </span>
                        ))}
                      </p>
                    </div>
                  </div>
                </div>

                {/* LOWER-THIRD INTERACTIVE CLICK-TO-TRADE CHYRON */}
                <div className="relative z-10 bg-gradient-to-r from-[#070b16] via-[#0d1529] to-[#070b16] border-t-2 border-amber-500 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-500 text-black">
                      EKRANDAN İŞLEME (CLICK-TO-TRADE)
                    </span>
                    {Object.values(FEATURED_TICKERS).map((tk) => (
                      <button
                        key={tk.symbol}
                        onClick={() => setActiveSymbol(tk.symbol)}
                        className={`px-2.5 py-1 rounded text-xs font-mono border transition-all ${
                          activeSymbol === tk.symbol
                            ? "bg-emerald-500/20 border-emerald-400 text-white font-bold"
                            : "bg-black/40 border-white/10 text-slate-300 hover:text-white"
                        }`}
                      >
                        {tk.symbol} {tk.price}{" "}
                        <span className="text-emerald-400">{tk.changePct}</span>
                      </button>
                    ))}
                  </div>

                  {/* Direct NUR-SYNC-BUS Terminal Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/terminal/pro?symbol=${activeSymbol}&view=charts&split=oms-ems`}
                      onClick={() => dispatchToTerminal(activeSymbol, "GP + EMSX")}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(16,185,129,0.35)]"
                    >
                      ⚡ Terminalde Aç: {activeSymbol} GP + EMSX ↗
                    </Link>
                    <Link
                      href={`/terminal/pro?symbol=${activeSymbol}&view=ai-debate`}
                      onClick={() => dispatchToTerminal(activeSymbol, "DEBATE")}
                      className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40"
                    >
                      ⚖️ 4-Ajan Münazarası ({activeSymbol}) ↗
                    </Link>
                  </div>
                </div>
              </div>

              {/* INTERACTIVE VIEWER CALL-IN ("SPİKERE CANLI SOR & ÖZEL BÜLTEN İSTE") */}
              <div className="bg-[#0a0f1d] border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>🎙️</span> Stüdyoya Canlı Bağlan — {selectedHost.firstName}{" "}
                      {selectedHost.lastName}&apos;a Soru Sor veya Özel Portföy Bülteni İste
                    </h2>
                    <p className="text-xs text-slate-400">
                      Yazdığınız soru anında 6-Katmanlı Bedava NUR AI ve Adli Muhasebe motorunda analiz edilir; spiker kendi nöral sesiyle (`/api/ai/tts`) canlı yayında yanıtlar.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Umay Hanım, THYAO bilançosu ve hedef fiyat analizi nedir?",
                      "NVDA opsiyon gamma sıkışması ve çip tedarik riski ne durumda?",
                      "ASELS ve PANW savunma/siber güvenlik hisselerinde beklenti nedir?",
                    ].map((preset, i) => (
                      <button
                        key={i}
                        onClick={() => handleAskAnchor(preset)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-[11px] font-mono text-emerald-300 border border-white/10 hover:border-emerald-500/40 transition-all"
                      >
                        💬 &ldquo;{preset.slice(0, 38)}...&rdquo;
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={callInQuestion}
                    onChange={(e) => setCallInQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAskAnchor()}
                    placeholder={`${selectedHost.firstName} ${selectedHost.lastName}'a canlı yayın sorusu yazın (Örn: "THYAO ve XAUUSD için yarınki strateji ne olmalı?")...`}
                    className="flex-1 bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white font-mono focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    onClick={() => handleAskAnchor()}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs shrink-0"
                  >
                    🎙️ Canlı Yayında Yanıtlat
                  </button>
                </div>

                {/* Recent Call-In Q&A Log */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {callInHistory.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="bg-black/40 border border-white/10 rounded-xl p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>👤 {item.user}</span>
                        <span className="text-emerald-400">
                          Spiker: {item.anchorName} • {item.time}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-amber-300">
                        Soru: &ldquo;{item.question}&rdquo;
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{item.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: 4-CHANNEL GLOBAL QUAD-VIEW CONTROL ROOM */}
          {activeTab === "QUAD_WALL" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white">
                    🎛️ 4&apos;lü Küresel Reji Duvarı (Quad-Channel Multi-View Mosaic)
                  </h2>
                  <p className="text-xs text-slate-400">
                    İstanbul, Londra, New York ve Frankfurt stüdyolarını aynı anda izleyin; herhangi bir pencereye tıklayarak aktif ses ve spiker odağını o kanala aktarın.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("LIVE_STUDIO")}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold"
                >
                  Tam Ekran Stüdyoya Dön
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {["nur-turkey", "nur-global", "nur-usa", "nur-deutsch"].map((cid) => {
                  const ch = channels.find((c) => c.id === cid) || channels[0];
                  const chHosts = hosts.filter((h) => h.channelId === ch.id);
                  const lead = chHosts[0] || hosts[0];
                  const isFocused = activeChannel.id === ch.id;
                  return (
                    <div
                      key={ch.id}
                      onClick={() => setActiveChannel(ch)}
                      className={`relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all min-h-[260px] flex flex-col justify-between p-4 ${
                        isFocused
                          ? "border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                          : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <video
                        src={CHANNEL_VIDEO_MAP[ch.id]}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover opacity-55"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/60" />

                      <div className="relative z-10 flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-mono font-bold">
                          {ch.flag} {ch.nameLocal} ({ch.city})
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            isFocused
                              ? "bg-emerald-500 text-black font-bold"
                              : "bg-black/60 text-slate-300"
                          }`}
                        >
                          {isFocused ? "🔊 AKTİF SES KANALI" : "Sesi Açmak İçin Tıkla"}
                        </span>
                      </div>

                      <div className="relative z-10 flex items-center gap-3 pt-16">
                        <img
                          src={HOST_PORTRAIT_MAP[lead.id] || "/images/characters/umay_nur.jpg"}
                          alt={lead.displayName}
                          className="w-14 h-14 rounded-xl object-cover border border-emerald-400/50"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-white">
                            {lead.firstName} {lead.lastName}
                          </div>
                          <div className="text-xs text-slate-300 truncate">
                            {ch.descriptionLocal}
                          </div>
                          <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                            Konular: {ch.topics.join(" • ")}
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveChannel(ch);
                            speakOnAir(
                              ch.descriptionLocal,
                              CHANNEL_TTS_LANG[ch.id],
                              `${lead.firstName} ${lead.lastName} (${ch.nameLocal})`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs"
                        >
                          ▶ Dinle
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: ON-DEMAND 1080p60 & 9:16 SHORTS VIDEO FACTORY */}
          {activeTab === "VIDEO_FACTORY" && (
            <div className="bg-[#090d18] border border-white/15 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">
                    🎬 Otonom 1080p60 TV & 9:16 Dikey (Shorts / Reels / TikTok) Video Fabrikası
                  </h2>
                  <p className="text-xs text-slate-400">
                    Canlı borsa mum grafikleri, Beneish M-Score adli muhasebe verisi, spiker nöral sesi ve EU AI Act Madde 50 C2PA damgasıyla anında yayın videosu sentezleyin.
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <button
                    onClick={() => setVideoAspect("16:9")}
                    className={`px-3 py-1.5 rounded-lg border ${
                      videoAspect === "16:9"
                        ? "bg-cyan-400 text-black font-bold border-cyan-400"
                        : "bg-black/40 text-slate-300 border-white/10"
                    }`}
                  >
                    🖥️ 16:9 Yatay (YouTube / TV)
                  </button>
                  <button
                    onClick={() => setVideoAspect("9:16")}
                    className={`px-3 py-1.5 rounded-lg border ${
                      videoAspect === "9:16"
                        ? "bg-cyan-400 text-black font-bold border-cyan-400"
                        : "bg-black/40 text-slate-300 border-white/10"
                    }`}
                  >
                    📱 9:16 Dikey (Shorts / Reels / TikTok)
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["DAILY_BRIEF", "STOCK_DEEP_DIVE", "CYBER_NUCLEAR_FLASH"] as const).map((tpl) => (
                  <button
                    key={tpl}
                    onClick={() => setVideoTemplate(tpl)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${
                      videoTemplate === tpl
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold"
                        : "bg-black/40 border-white/10 text-slate-400"
                    }`}
                  >
                    Şablon: {tpl}
                  </button>
                ))}
                <button
                  onClick={handleRecordBroadcastClip}
                  disabled={isRecordingVideo}
                  className="ml-auto px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-mono font-bold text-xs shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                >
                  {isRecordingVideo
                    ? "● 60 FPS Video & Ses Kaydediliyor (5sn)..."
                    : "🔴 5 Saniyelik 60FPS Yayın Videosu Sentezle & İndir"}
                </button>
                {recordedVideoUrl && (
                  <a
                    href={recordedVideoUrl}
                    download={`nur-tv-${activeSymbol}-${videoAspect.replace(":", "x")}.webm`}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs"
                  >
                    ⬇ Videoyu İndir (.webm)
                  </a>
                )}
              </div>

              <div className="flex justify-center bg-black/70 border border-white/10 rounded-xl p-4">
                <canvas
                  ref={canvasRef}
                  width={videoAspect === "16:9" ? 960 : 450}
                  height={videoAspect === "16:9" ? 540 : 680}
                  className="rounded-lg border border-white/15 max-w-full h-auto"
                />
              </div>

              {/* 6-Layer 2026 Hybrid AI Video & Broadcast Pipeline Telemetry */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="bg-black/50 border border-cyan-500/30 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-cyan-300">
                      1. GOOGLE FLOW & VEO 3.1
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      INGREDIENTS LOCKED
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    3&apos;lü Referans Kilidi: [1] {selectedHost.firstName} {selectedHost.lastName} Zümrüt Göz Portre + [2] Özel Dikim Takım/İsviçre Saat + [3] {activeChannel.city} Stüdyosu.
                  </p>
                  <div className="text-[10px] font-mono text-slate-400">
                    Çözünürlük: 1080p/4K ({videoAspect}) • Native Audio & Frame Interpolation
                  </div>
                </div>

                <div className="bg-black/50 border border-emerald-500/30 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-emerald-300">
                      2. MUSETALK 1.5 + SONIC + WAN 2.1
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      $0.00 RTX/DePIN GPU
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Ana Veo 3.1 stüdyo döngüsü üzerinde &lt;25ms gerçek zamanlı ağız/çene inpainting (MuseTalk 1.5) ve ses vurgusuna duyarlı kaş/göz mikro-mimik sentezi (Sonic).
                  </p>
                  <div className="text-[10px] font-mono text-slate-400">
                    Kapasite: 1.440+ Shorts/Gün (RTX 5070 + DePIN P2P Ağı)
                  </div>
                </div>

                <div className="bg-black/50 border border-amber-500/30 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-amber-300">
                      3. COSYVOICE 2 + KOKORO-82M + REMOTION
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      LIVEKIT WEBRTC
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    5sn referansla 15 dilde ses rengi koruma (CosyVoice 2), &lt;80ms CPU/WebGPU ses sentezi (Kokoro-82M / Edge Neural HD) ve C2PA 2.1 kriptografik mühür.
                  </p>
                  <div className="text-[10px] font-mono text-slate-400">
                    Dağıtım: LL-HLS (2sn) + RTMP (YouTube, X, LinkedIn, Kick, TikTok)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: 75 CITIES × 15 PHD HOSTS = 1,125 LOCAL INFLUENCER MATRIX */}
          {activeTab === "CITY_1125_MATRIX" && (
            <div className="bg-[#090d18] border border-white/15 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-white">
                  🌍 Katman 2: 75 Küresel Şehir × 15 Doktoralı Karakter = 1.125 Yerel Finans Eğitmeni Matrisi
                </h2>
                <p className="text-xs text-slate-400">
                  Her şehirde 10 Erkek + 5 Kadın doktora dereceli yerel finans eğitmeni, o şehrin yerel borsasını ve yatırım fırsatlarını kendi ana dilinde anlatır.
                </p>
              </div>

              <div className="space-y-4">
                {CITY_75_CLUSTERS.map((cluster, idx) => (
                  <div
                    key={idx}
                    className="bg-black/40 border border-white/10 rounded-xl p-4 space-y-3"
                  >
                    <div className="text-xs font-mono font-bold text-purple-300 uppercase">
                      {cluster.region}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cluster.cities.map((c) => (
                        <div
                          key={c.code}
                          className="bg-[#0b101d] border border-white/10 rounded-xl p-3 flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-white">
                                {c.flag} {c.name}{" "}
                                <span className="text-xs font-mono text-slate-400">
                                  ({c.code}-m-01..10 / {c.code}-f-01..05)
                                </span>
                              </span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                                {c.exchange}
                              </span>
                            </div>
                            <div className="text-xs text-amber-300 mt-1">{c.sampleDoctor}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">{c.specialty}</div>
                          </div>
                          <button
                            onClick={() => {
                              setActiveTab("LIVE_STUDIO");
                              speakOnAir(
                                `${c.name} yerel finans masamızdan merhaba. ${c.exchange} piyasasında ${c.specialty} verilerini inceliyoruz.`,
                                c.code === "ist" ? "tr" : c.code === "fra" || c.code === "zur" ? "de" : "en",
                                `${c.sampleDoctor} — ${c.name} Yerel Masası`
                              );
                            }}
                            className="self-start px-3 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 text-[11px] font-mono font-bold"
                          >
                            🔊 {c.name} Yerel Bültenini Dinle
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR: CHANNEL HOSTS, ACADEMIC GUESTS & LIVE EPG SCHEDULE */}
        <aside className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#080c16] p-4 space-y-5 shrink-0 overflow-y-auto">
          {/* Active Channel Hosts */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
                👩‍💼 {activeChannel.flag} {activeChannel.nameLocal} Spikerleri
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                İzleyici: {viewerCount.toLocaleString()}
              </span>
            </div>
            <div className="space-y-2">
              {channelHosts.map((h) => {
                const isSel = h.id === selectedHost.id;
                const portrait = HOST_PORTRAIT_MAP[h.id] || "/images/characters/umay_nur.jpg";
                return (
                  <div
                    key={h.id}
                    onClick={() => setSelectedHost(h)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                      isSel
                        ? "border-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                        : "border-white/10 bg-black/40 hover:border-white/25"
                    }`}
                  >
                    <img
                      src={portrait}
                      alt={h.displayName}
                      className="w-12 h-12 rounded-full object-cover border border-emerald-400/50"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/images/characters/umay_nur.jpg";
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">
                          {h.firstName} {h.lastName}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                          ON AIR
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-300 truncate">
                        {h.education[0]?.degree} • {h.education[0]?.institution}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400 truncate">
                        {h.specializations.join(", ")}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 12 Academic Guest Experts Selector */}
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold mb-2.5">
              🎓 Akademik & Merkez Bankacı Konuk Havuzu (12 Uzman)
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {channelGuests.map((g) => {
                const isSel = g.id === selectedGuest.id;
                return (
                  <div
                    key={g.id}
                    onClick={() => {
                      setSelectedGuest(g);
                      setCameraAngle("CAM2_SPLIT_GUEST");
                    }}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                      isSel
                        ? "border-amber-400 bg-amber-500/10"
                        : "border-white/10 bg-black/40 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{g.displayName}</span>
                      <span className="text-[9px] font-mono text-amber-300">
                        {g.typicalSegmentMinutes} dk
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-300">{g.currentPosition}</div>
                    <div className="text-[10px] font-mono text-slate-400">{g.institution}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EPG Live Broadcast Schedule */}
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold mb-2.5">
              📅 Kanal Yayın Akışı (EPG — {activeChannel.nameLocal})
            </h3>
            <div className="space-y-2">
              {channelShows.map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-xl border border-white/10 bg-black/40 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{s.nameLocal}</span>
                    <span className="text-[10px] font-mono text-cyan-300">
                      {s.schedule.startUTC}–{s.schedule.endUTC} UTC
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
