"use client";

import Link from "next/link";

export default function DownloadPage() {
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
            NUR <span className="text-emerald-400">FINANCE</span> {"//"} DESKTOP
          </span>
        </Link>
        <div className="flex items-center gap-4 text-xs font-mono">
          <Link href="/terminal/free" className="text-slate-400 hover:text-white">
            Free Web Terminal
          </Link>
          <Link href="/auth/login" className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-emerald-300">
            Sign In
          </Link>
        </div>
      </header>

      {/* Main Download Hub */}
      <main className="max-w-5xl mx-auto px-6 py-16 space-y-12">
        <div className="text-center space-y-4">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            ELECTRON 44 WORKSTATION • V3.0 PRO
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Download NUR Finance Desktop Workstation
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Multi-monitor dockable windows, low-latency Direct Market Access (DMA), local WebAssembly calculation engines, and integrated AI Quant Copilots.
          </p>
        </div>

        {/* Download Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Windows */}
          <div className="p-8 rounded-2xl border border-emerald-500/30 bg-[#0b0f19] space-y-6 relative shadow-[0_0_25px_rgba(16,185,129,0.15)]">
            <div className="flex justify-between items-start">
              <span className="text-2xl">🪟</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                RECOMMENDED
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Windows 10 / 11</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">x64 / ARM64 • 64-bit Installer</p>
            </div>
            <ul className="text-xs font-mono text-slate-400 space-y-2">
              <li>✓ Multi-window docking (FlexLayout)</li>
              <li>✓ Hardware GPU acceleration (DirectX 12)</li>
              <li>✓ Ultra-low latency WebSocket price stream</li>
              <li>✓ Auto-update channel enabled</li>
            </ul>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert("NUR Finance Desktop installer for Windows is preparing. Use the terminal in browser in the meantime!");
              }}
              className="block text-center w-full py-3 rounded-xl font-mono text-xs font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
            >
              Download for Windows (.exe) ➔
            </a>
          </div>

          {/* macOS */}
          <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] space-y-6 hover:border-white/20 transition-all">
            <span className="text-2xl">🍏</span>
            <div>
              <h3 className="text-xl font-bold text-white">macOS</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Apple Silicon (M1/M2/M3/M4) & Intel</p>
            </div>
            <ul className="text-xs font-mono text-slate-400 space-y-2">
              <li>✓ Native Metal WebGPU acceleration</li>
              <li>✓ High-DPI Retina display optimization</li>
              <li>✓ Low power mode background compute</li>
              <li>✓ macOS Universal Binary (.dmg)</li>
            </ul>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert("NUR Finance Desktop DMG installer is preparing.");
              }}
              className="block text-center w-full py-3 rounded-xl font-mono text-xs font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-all"
            >
              Download for macOS (.dmg) ➔
            </a>
          </div>

          {/* Linux */}
          <div className="p-8 rounded-2xl border border-white/10 bg-[#0b0f19] space-y-6 hover:border-white/20 transition-all">
            <span className="text-2xl">🐧</span>
            <div>
              <h3 className="text-xl font-bold text-white">Linux</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Ubuntu, Debian, Fedora, Arch (.AppImage)</p>
            </div>
            <ul className="text-xs font-mono text-slate-400 space-y-2">
              <li>✓ Wayland & X11 native support</li>
              <li>✓ Headless server daemon compatible</li>
              <li>✓ High-frequency tick network driver</li>
              <li>✓ AppImage & .deb packages</li>
            </ul>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert("NUR Finance Desktop AppImage is preparing.");
              }}
              className="block text-center w-full py-3 rounded-xl font-mono text-xs font-bold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition-all"
            >
              Download Linux (.AppImage) ➔
            </a>
          </div>
        </div>

        {/* Verification & Setup notes */}
        <div className="p-6 rounded-2xl border border-white/10 bg-black/40 space-y-3 font-mono text-xs">
          <div className="text-emerald-400 font-bold uppercase tracking-wider">
            🔐 Institutional Connection Instructions
          </div>
          <ol className="list-decimal list-inside space-y-2 text-slate-300">
            <li>Download and install the desktop package for your operating system.</li>
            <li>Launch the application and enter your verified <span className="text-emerald-300">@nurfinance.com</span> email and master password.</li>
            <li>For Bloomberg (NUR B) and Reuters (NUR R) tiers, your history and invitation cryptographic signatures will be verified automatically on first boot.</li>
            <li>Connect your local or hardware broker credentials (Alpaca, Interactive Brokers, Binance API) into your encrypted on-device keystore.</li>
          </ol>
        </div>
      </main>
    </div>
  );
}

