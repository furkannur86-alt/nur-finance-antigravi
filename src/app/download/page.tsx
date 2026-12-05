"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function DownloadPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setPwaInstalled(true);
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black">
      {/* Top bar */}
      <header className="border-b border-white/10 bg-[#0a0e17]/80 backdrop-blur-md px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-amber-500 p-0.5">
            <div className="w-full h-full bg-[#0a0e17] rounded-[6px] flex items-center justify-center font-mono font-black text-emerald-400 text-sm">
              N
            </div>
          </div>
          <span className="font-mono font-black tracking-wider text-white">
            NUR <span className="text-emerald-400">FINANCE</span> {"//"} TERMINALS
          </span>
        </Link>
        <div className="flex items-center gap-4 text-xs font-mono">
          <Link href="/terminal" className="text-emerald-300 hover:text-emerald-200 font-bold">
            Open Web Terminal
          </Link>
          <Link href="/pricing" className="text-slate-400 hover:text-white">
            Pricing
          </Link>
          <Link href="/auth/login" className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-emerald-300">
            Sign In
          </Link>
        </div>
      </header>

      {/* Main Download & Terminal Hub */}
      <main className="max-w-5xl mx-auto px-6 py-14 space-y-12">
        <div className="text-center space-y-4">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            DUAL BLOOMBERG ⟺ REUTERS / LSEG EIKON ENGINE • V8.1 SOVEREIGN
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            All NUR Finance Terminals
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Every terminal natively understands <strong>both Bloomberg codes</strong> (<code>AAPL US Equity GP &lt;GO&gt;</code>, <code>FA</code>, <code>EMSX</code>, <code>OVME</code>, <code>TOP</code>) and <strong>Reuters / LSEG Eikon codes &amp; RICs</strong> (<code>AAPL.O CHART</code>, <code>FIN</code>, <code>OV</code>, <code>REDI</code>, <code>OPTCHAIN</code>, <code>NEWS</code>, <code>EUR= FX</code>).
          </p>
        </div>

        {/* 3 Core Client Surfaces */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Web Workstation */}
          <div className="p-7 rounded-2xl border border-emerald-500/40 bg-[#0b0f19] space-y-5 shadow-[0_0_25px_rgba(16,185,129,0.14)]">
            <div className="flex justify-between items-start">
              <span className="text-2xl">🌐</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                INSTANT LIVE
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Web Sovereign Terminal</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Chrome • Edge • Safari • Firefox</p>
            </div>
            <ul className="text-xs font-mono text-slate-400 space-y-2">
              <li>✓ Dual Bloomberg + Reuters/LSEG parser</li>
              <li>✓ 50+ institutional quant &amp; cyber panels</li>
              <li>✓ 3D Earth, 10 Verticals &amp; NUR-FCDS</li>
              <li>✓ Split-screen chains (<code>GP + FA</code> / <code>CHART + FIN</code>)</li>
            </ul>
            <div className="flex flex-col gap-2">
              <Link
                href="/terminal"
                className="block text-center w-full py-3 rounded-xl font-mono text-xs font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition-all"
              >
                Launch Sovereign Terminal ➔
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/earth" className="text-center py-2 rounded-lg text-[11px] font-mono border border-white/10 hover:bg-white/5 text-slate-300">
                  3D Earth (/earth)
                </Link>
                <Link href="/tv" className="text-center py-2 rounded-lg text-[11px] font-mono border border-white/10 hover:bg-white/5 text-slate-300">
                  Live TV (/tv)
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile PWA (iOS & Android) */}
          <div className="p-7 rounded-2xl border border-cyan-500/30 bg-[#0b0f19] space-y-5">
            <div className="flex justify-between items-start">
              <span className="text-2xl">📱</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                iOS &amp; ANDROID PWA
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Mobile Terminal App</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">iPhone • iPad • Android • Zero App Store Wait</p>
            </div>
            <ul className="text-xs font-mono text-slate-400 space-y-2">
              <li>✓ Native full-screen Home Screen app</li>
              <li>✓ Thumb-friendly Mobile Bottom Dock</li>
              <li>✓ Dual BBG/LSEG command bar on mobile</li>
              <li>✓ Instant geo-language (EN/DE/TR/JA/AR/ZH/ES)</li>
            </ul>
            {pwaInstalled ? (
              <div className="text-center py-3 rounded-xl font-mono text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                ✓ Installed on Device
              </div>
            ) : deferredPrompt ? (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="w-full py-3 rounded-xl font-mono text-xs font-bold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition-all cursor-pointer"
              >
                Install Mobile / Desktop App Now ➔
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-[11px] font-mono text-slate-300 leading-relaxed">
                <strong>iPhone/iPad:</strong> Safari → Share (↑) → <em>Add to Home Screen</em>.<br />
                <strong>Android/Chrome:</strong> Menu (⋮) → <em>Install App</em>.
              </div>
            )}
          </div>

          {/* Electron Desktop Workstation */}
          <div className="p-7 rounded-2xl border border-amber-500/30 bg-[#0b0f19] space-y-5">
            <div className="flex justify-between items-start">
              <span className="text-2xl">🖥️</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                ELECTRON WORKSTATION
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Desktop Multi-Monitor</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Windows 10/11 • macOS • Linux</p>
            </div>
            <ul className="text-xs font-mono text-slate-400 space-y-2">
              <li>✓ Multi-monitor NUR-SYNC-BUS windows</li>
              <li>✓ Hardware F2–F12 Dual BBG/LSEG keys</li>
              <li>✓ Native desktop alerts &amp; full-screen mode</li>
              <li>✓ Portable .exe workstation build ready</li>
            </ul>
            <Link
              href="/pricing"
              className="block text-center w-full py-3 rounded-xl font-mono text-xs font-bold bg-amber-400/20 text-amber-200 border border-amber-400/40 hover:bg-amber-400/30 transition-all"
            >
              Enterprise &amp; Desktop License ➔
            </Link>
          </div>
        </div>

        {/* Dual Bloomberg <-> Reuters Command Parity Reference */}
        <div className="p-6 rounded-2xl border border-white/10 bg-black/40 space-y-4 font-mono text-xs">
          <div className="text-emerald-400 font-bold uppercase tracking-wider">
            ⌨️ Dual Bloomberg ⟺ Reuters / LSEG Eikon Native Command Parity
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[11px]">
            {[
              ["Charts", "AAPL US Equity GP", "AAPL.O CHART"],
              ["Overview", "THYAO TI Equity DES", "THYAO.IS OV"],
              ["Financials", "SAP GR Equity FA", "SAPG.DE FIN"],
              ["Execution / DOM", "NVDA EMSX", "NVDA.O REDI"],
              ["Options & Greeks", "SPY OVME", ".SPX OPTCHAIN"],
              ["News Wire", "TOP <GO>", "NEWS / TOPNEWS"],
              ["Macro Calendar", "ECO / WIRP", "ECON / CBANK"],
              ["Yield Curve", "YCRV <GO>", "YC / US10YT=RR"],
              ["FX & Commodities", "EURUSD Curncy FXIP", "EUR= FX"],
              ["World Indices", "WEI <GO>", "MKT / .GDAXI"],
              ["Screener & Comps", "EQS / RV", "SCREEN / PEERS"],
              ["Estimates & IDE", "ANR / BQNT", "EST / CODEBOOK"],
            ].map(([label, bbg, lseg]) => (
              <div key={label} className="p-2.5 rounded-lg bg-slate-900/70 border border-white/5 flex flex-col gap-1">
                <span className="text-slate-400 font-bold">{label}</span>
                <div className="flex justify-between gap-2">
                  <span className="text-amber-300">BBG: {bbg}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-cyan-300">LSEG: {lseg}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
