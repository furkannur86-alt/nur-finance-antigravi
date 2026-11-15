"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";

export interface AudioReactiveAnchorProps {
  anchorName: string;
  anchorTitle?: string;
  audioSrc?: string;
  mediaStream?: MediaStream;
  isActive?: boolean;
  signatureStyle?: string;
  eyeColor?: string;
  className?: string;
  onAudioEnd?: () => void;
}

const DEFAULT_EYE_COLOR = "#00C853";
const BG_COLOR = "#0a0c10";
const GRID_COLOR = "#1a1d28";
const ACCENT_COLOR = "#00d4ff";
const NUR_BLUE = "#0055ff";

const FACE_POINTS = [
  [200, 60], [260, 50], [320, 60],
  [360, 100], [370, 160], [360, 230],
  [340, 290], [310, 340], [260, 360],
  [210, 340], [180, 290], [160, 230],
  [150, 160], [160, 100],
] as const;

function facePath(): string {
  const pts = FACE_POINTS;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0]} ${pts[i][1]}`;
  }
  return d + " Z";
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export default function AudioReactiveAnchor({
  anchorName,
  anchorTitle,
  audioSrc,
  mediaStream,
  isActive = true,
  signatureStyle,
  eyeColor = DEFAULT_EYE_COLOR,
  className = "",
  onAudioEnd,
}: AudioReactiveAnchorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | MediaStreamAudioSourceNode | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);
  const [rms, setRms] = useState(0);

  const isBrowser = typeof window !== "undefined";

  const setupAudio = useCallback(() => {
    if (!isBrowser) return;
    try {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      let src: MediaElementAudioSourceNode | MediaStreamAudioSourceNode | null = null;

      if (mediaStream) {
        src = ctx.createMediaStreamSource(mediaStream);
      } else if (audioSrc) {
        const audio = new Audio(audioSrc);
        audio.crossOrigin = "anonymous";
        audio.addEventListener("ended", () => onAudioEnd?.());
        src = ctx.createMediaElementSource(audio);
        audioElRef.current = audio;
      }

      if (src) {
        src.connect(analyser);
        analyser.connect(ctx.destination);
      }

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = src;
    } catch {
      // Web Audio API not available — static fallback
    }
  }, [audioSrc, mediaStream, isBrowser, onAudioEnd]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const analyser = analyserRef.current;
    const bufferLength = analyser ? analyser.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);
    if (analyser) analyser.getByteFrequencyData(dataArray);

    let currentRms = 0;
    for (let i = 0; i < bufferLength; i++) currentRms += dataArray[i] * dataArray[i];
    currentRms = Math.sqrt(currentRms / bufferLength) / 255;
    setRms(currentRms);

    // Background
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 0.5;
    const gridSize = 30;
    for (let x = 0; x < W; x += gridSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += gridSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Pulsing border
    const borderGlow = clamp(currentRms * 3, 0.15, 1);
    ctx.strokeStyle = eyeColor;
    ctx.globalAlpha = borderGlow;
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.globalAlpha = 1;

    // Frequency bars around face perimeter
    const cx = W / 2;
    const cy = H * 0.42;
    const barCount = Math.min(bufferLength, 48);
    for (let i = 0; i < barCount; i++) {
      const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
      const val = dataArray[i] / 255;
      const innerR = 130;
      const outerR = innerR + val * 60;
      const x1 = cx + Math.cos(angle) * innerR;
      const y1 = cy + Math.sin(angle) * innerR;
      const x2 = cx + Math.cos(angle) * outerR;
      const y2 = cy + Math.sin(angle) * outerR;

      ctx.strokeStyle = eyeColor;
      ctx.globalAlpha = 0.3 + val * 0.7;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Waveform EQ band
    const eqY = H * 0.65;
    const eqH = 40;
    const barW = W / bufferLength;
    for (let i = 0; i < bufferLength; i++) {
      const val = dataArray[i] / 255;
      const h = val * eqH;
      ctx.fillStyle = ACCENT_COLOR;
      ctx.globalAlpha = 0.5 + val * 0.5;
      ctx.fillRect(i * barW, eqY + (eqH - h) / 2, barW - 1, h);
    }
    ctx.globalAlpha = 1;

    // Scanline effect
    const scanY = (Date.now() * 0.05) % H;
    ctx.fillStyle = eyeColor;
    ctx.globalAlpha = 0.04;
    ctx.fillRect(0, scanY, W, 2);
    ctx.globalAlpha = 1;

    rafRef.current = requestAnimationFrame(drawFrame);
  }, [eyeColor]);

  useEffect(() => {
    if (!isBrowser || !isActive) return;
    setupAudio();
    rafRef.current = requestAnimationFrame(drawFrame);

    if (audioElRef.current && audioSrc) {
      audioElRef.current.play().catch(() => {});
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
      sourceRef.current = null;
      analyserRef.current = null;
      audioCtxRef.current = null;
    };
  }, [isActive, isBrowser, setupAudio, drawFrame, audioSrc]);

  const glowIntensity = clamp(rms * 4, 0.3, 1);
  const eyeShadow = `0 0 ${8 + rms * 24}px ${eyeColor}`;

  return (
    <div
      className={`relative overflow-hidden bg-[#0a0c10] ${className}`}
      style={{ minHeight: 300 }}
      data-testid="audio-reactive-anchor"
    >
      {/* Canvas for waveform/frequency visualization */}
      <canvas
        ref={canvasRef}
        width={520}
        height={420}
        className="absolute inset-0 w-full h-full"
        style={{ imageRendering: "pixelated" }}
      />

      {/* SVG geometric face overlay */}
      <svg
        viewBox="0 0 520 420"
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Face outline */}
        <path
          d={facePath()}
          fill="none"
          stroke={ACCENT_COLOR}
          strokeWidth={1.5}
          opacity={0.6 + rms * 0.4}
          transform="translate(0, 10)"
        />

        {/* Left eye */}
        <ellipse
          cx={225}
          cy={170}
          rx={18}
          ry={10}
          fill={eyeColor}
          opacity={glowIntensity}
          style={{ filter: `drop-shadow(${eyeShadow})` }}
          data-testid="anchor-eye-left"
        />

        {/* Right eye */}
        <ellipse
          cx={295}
          cy={170}
          rx={18}
          ry={10}
          fill={eyeColor}
          opacity={glowIntensity}
          style={{ filter: `drop-shadow(${eyeShadow})` }}
          data-testid="anchor-eye-right"
        />

        {/* Nose line */}
        <line x1={260} y1={195} x2={260} y2={230} stroke={ACCENT_COLOR} strokeWidth={1} opacity={0.3} />

        {/* Mouth */}
        <path
          d={`M 235 ${255 - rms * 5} Q 260 ${260 + rms * 10} 285 ${255 - rms * 5}`}
          fill="none"
          stroke={ACCENT_COLOR}
          strokeWidth={1.2}
          opacity={0.5}
        />
      </svg>

      {/* NUR Finance logo badge — top left */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: NUR_BLUE, boxShadow: `0 0 6px ${NUR_BLUE}` }}
        />
        <span className="text-[10px] font-mono tracking-wider text-slate-400">NUR FINANCE</span>
      </div>

      {/* AI disclosure badge — EU AI Act Art. 50 */}
      <div
        className="absolute top-3 right-3 z-10 px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wider border"
        style={{
          color: "#7a8090",
          borderColor: "#2a2d3a",
          backgroundColor: "rgba(10,12,16,0.8)",
        }}
        data-testid="ai-disclosure-badge"
      >
        AI GENERATED
      </div>

      {/* Anchor info — bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-10 px-4 py-3 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10cc] to-transparent">
        <div className="flex items-end justify-between">
          <div>
            <p
              className="text-sm font-semibold tracking-wide"
              style={{ color: "#e8eaf0" }}
              data-testid="anchor-name"
            >
              {anchorName}
            </p>
            {anchorTitle && (
              <p className="text-[11px] font-mono" style={{ color: ACCENT_COLOR }}>
                {anchorTitle}
              </p>
            )}
            {signatureStyle && (
              <p className="text-[9px] font-mono mt-0.5" style={{ color: "#7a8090" }}>
                {signatureStyle}
              </p>
            )}
          </div>
          {/* Audio level indicator */}
          <div className="flex items-end gap-[2px] h-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="w-[3px] rounded-sm transition-all duration-75"
                style={{
                  height: `${clamp((rms * (i + 1) * 3) * 16, 2, 16)}px`,
                  backgroundColor: rms > 0.1 ? eyeColor : "#2a2d3a",
                  opacity: rms > (i / 8) ? 0.9 : 0.2,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* LIVE indicator */}
      {isActive && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600/80">
          <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span className="text-[9px] font-bold tracking-widest text-white">HUD</span>
        </div>
      )}
    </div>
  );
}

export { DEFAULT_EYE_COLOR };
