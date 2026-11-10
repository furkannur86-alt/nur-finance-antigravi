"use client";

import React, { useEffect, useState, useRef } from "react";
import { ClientPoCMiner, MinerStatus } from "@/lib/mining/clientMiningWorker";
import { connectWeb3Wallet, WalletState } from "@/lib/crypto/wallet-gateway";

export default function ComputeAndWalletDock() {
  const [isMining, setIsMining] = useState(false);
  const [throttle, setThrottle] = useState(15);
  const [minerStatus, setMinerStatus] = useState<MinerStatus>({
    isRunning: false,
    hashrateHs: 0,
    totalHashes: 0,
    acceptedShares: 0,
    unclaimedNur: 0,
  });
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

  const minerRef = useRef<ClientPoCMiner | null>(null);

  // Initialize Miner Instance
  useEffect(() => {
    minerRef.current = new ClientPoCMiner(
      {
        regionCode: "EU-CENTRAL",
        throttlePercent: throttle,
        walletAddress: wallet.address || "0xUnregisteredTerminalGuest",
      },
      (status) => {
        setMinerStatus({ ...status });
      }
    );

    return () => {
      if (minerRef.current) {
        minerRef.current.stop();
      }
    };
  }, []);

  const toggleMining = () => {
    if (!minerRef.current) return;
    if (isMining) {
      minerRef.current.stop();
      setIsMining(false);
    } else {
      minerRef.current.start();
      setIsMining(true);
    }
  };

  const handleThrottleChange = (newVal: number) => {
    setThrottle(newVal);
    if (minerRef.current) {
      // Re-create or update miner
      const wasRunning = isMining;
      if (wasRunning) minerRef.current.stop();
      minerRef.current = new ClientPoCMiner(
        {
          regionCode: "EU-CENTRAL",
          throttlePercent: newVal,
          walletAddress: wallet.address || "0xUnregisteredGuest",
        },
        (status) => setMinerStatus({ ...status })
      );
      if (wasRunning) {
        minerRef.current.start();
      }
    }
  };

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

  return (
    <div className="w-full bg-[#080c14]/95 border-b border-emerald-500/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs shadow-md backdrop-blur-md z-30">
      {/* ── LEFT: PROOF-OF-COMPUTE (DePIN MINER CONTROLLER) ── */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMining}
            className={`px-3 py-1 rounded text-[11px] font-bold tracking-wider transition-all flex items-center gap-2 ${
              isMining
                ? "bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.5)] animate-pulse"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isMining ? "bg-black" : "bg-emerald-400"
              }`}
            />
            {isMining ? "POC MINER: ACTIVE" : "START POC MINER"}
          </button>
          <span className="text-[10px] text-slate-400">Compute-For-Access • NCC Kredisi</span>
        </div>

        {/* Live Hash Telemetry */}
        <div className="flex items-center gap-3 bg-black/40 px-3 py-1 rounded border border-white/5 text-[11px]">
          <div>
            <span className="text-slate-500 mr-1.5">SPEED:</span>
            <span className={isMining ? "text-emerald-400 font-bold" : "text-slate-400"}>
              {minerStatus.hashrateHs.toLocaleString()} H/s
            </span>
          </div>
          <div className="text-slate-600">|</div>
          <div>
            <span className="text-slate-500 mr-1.5">SHARES:</span>
            <span className="text-slate-200 font-bold">{minerStatus.acceptedShares}</span>
          </div>
          <div className="text-slate-600">|</div>
          <div>
            <span className="text-slate-500 mr-1.5">KAZANÇ:</span>
            <span className="text-amber-400 font-bold">{minerStatus.unclaimedNur} NCC</span>
            <span className="text-[9px] text-slate-500 ml-1 hidden lg:inline">(Terminal Kredisi)</span>
          </div>
        </div>

        {/* CPU Throttle Slider */}
        <div className="flex items-center gap-2 bg-black/20 px-2.5 py-1 rounded border border-white/5">
          <span className="text-[10px] text-slate-400">CPU CAP:</span>
          <input
            type="range"
            min="5"
            max="35"
            step="5"
            value={throttle}
            onChange={(e) => handleThrottleChange(Number(e.target.value))}
            className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <span className="text-[10px] text-emerald-400 font-bold w-7 text-right">
            {throttle}%
          </span>
        </div>
      </div>

      {/* ── RIGHT: WEB3 SOVEREIGN CRYPTO VAULT ── */}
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
              <span className="text-slate-500 mr-1">BALANCE:</span>
              <span className="text-amber-400 font-bold">
                {wallet.nurBalance.toLocaleString()} NUR
              </span>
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
            <span>🦊</span>
            <span>{isConnecting ? "CONNECTING..." : "CONNECT WEB3 VAULT"}</span>
          </button>
        )}

        <div className="text-[10px] text-slate-500 uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
          AES-256 ZERO-KNOWLEDGE
        </div>
      </div>
    </div>
  );
}

