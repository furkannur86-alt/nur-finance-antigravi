"use client";

import React, { useState } from "react";
import { connectWeb3Wallet, WalletState } from "@/lib/crypto/wallet-gateway";
import { calculateNccComputeCredits, NCC_CONVERSION_RATE_EUR_PER_10_CREDITS } from "@/lib/depin/ncc-engine";

export default function ComputeAndWalletDock() {
  const [nccCredits] = useState<number>(() =>
    calculateNccComputeCredits({
      gflopsContributed: 12000,
      uptimeHours: 4,
      taskType: "MONTE_CARLO_10K_SIM",
      hardwareEfficiencyBonus: 1.1,
    })
  );
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    nurBalance: 0,
    ethBalance: 0,
    providerName: "Disconnected",
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    try {
      const state = await connectWeb3Wallet();
      setWallet(state);
    } catch (err) {
      console.error("Wallet connection failed:", err);
    } finally {
      setIsConnecting(false);
    }
  };

  const copyAddress = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const euroCreditValue = ((nccCredits / 10) * NCC_CONVERSION_RATE_EUR_PER_10_CREDITS).toFixed(2);

  return (
    <div className="w-full bg-[#080c14]/95 border-b border-emerald-500/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs shadow-md backdrop-blur-md z-30">
      {/* ── LEFT: CLOSED-LOOP NCC COMPUTE CREDITS (PSD2 Art. 3(k) — ZERO MINING) ── */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded text-[11px] font-bold tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            NCC CLOSED-LOOP CREDITS
          </span>
          <span className="text-[10px] text-slate-400">
            PSD2 Art. 3(k) Utility Credits • Zero Cryptomining
          </span>
        </div>

        <div className="flex items-center gap-3 bg-black/40 px-3 py-1 rounded border border-white/5 text-[11px]">
          <div>
            <span className="text-slate-500 mr-1.5">BALANCE:</span>
            <span className="text-amber-400 font-bold">{nccCredits} NCC</span>
            <span className="text-[9px] text-slate-500 ml-1 hidden lg:inline">(€{euroCreditValue} Discount Value)</span>
          </div>
          <div className="text-slate-600">|</div>
          <div>
            <span className="text-slate-500 mr-1.5">CUSTODY:</span>
            <span className="text-emerald-400 font-bold">NON-CUSTODIAL (§32 KWG COMPLIANT)</span>
          </div>
        </div>
      </div>

      {/* ── RIGHT: NON-CUSTODIAL WEB3 WALLET ── */}
      <div className="flex items-center gap-3">
        {wallet.isConnected ? (
          <div className="flex items-center gap-3 bg-black/40 px-3 py-1 rounded border border-emerald-500/30">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <button
                onClick={copyAddress}
                title="Click to copy address"
                className="text-[11px] text-emerald-300 hover:text-emerald-200 underline font-bold"
              >
                {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
              </button>
              {copied && <span className="text-[9px] text-emerald-400 font-sans">Copied!</span>}
            </div>

            <div className="text-slate-600">|</div>

            <div className="text-[11px]">
              <span className="text-slate-500 mr-1">ETH:</span>
              <span className="text-cyan-400 font-bold">{wallet.ethBalance} ETH</span>
            </div>
          </div>
        ) : (
          <button
            onClick={handleConnectWallet}
            disabled={isConnecting}
            className="px-3 py-1 rounded bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-black font-bold text-[11px] shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <span>🔐</span>
            <span>{isConnecting ? "CONNECTING..." : "CONNECT READ-ONLY WALLET"}</span>
          </button>
        )}

        <div className="text-[10px] text-slate-500 uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
          AES-256 ZERO-KNOWLEDGE
        </div>
      </div>
    </div>
  );
}
