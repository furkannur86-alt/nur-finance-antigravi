"use client";

import React, { useState, useRef, useEffect } from "react";
import { postTerminalSyncMessage } from "@/lib/terminal/syncChannel";

export interface ModPanelProps {
  id: string;
  title: string;
  icon?: string;
  defaultPosition?: { x: number; y: number };
  defaultSize?: { width: number; height: number };
  minSize?: { width: number; height: number };
  resizable?: boolean;
  draggable?: boolean;
  detachable?: boolean;
  closable?: boolean;
  onClose?: () => void;
  onPopout?: () => void;
  onMaximize?: () => void;
  onMinimize?: () => void;
  children: React.ReactNode;
  className?: string;
}

export default function ModPanel({
  id,
  title,
  icon = "⚡",
  defaultPosition = { x: 50, y: 70 },
  defaultSize = { width: 560, height: 420 },
  minSize = { width: 320, height: 220 },
  resizable = true,
  draggable = true,
  detachable = true,
  closable = true,
  onClose,
  onPopout,
  onMaximize,
  onMinimize,
  children,
  className = "",
}: ModPanelProps) {
  const [pos, setPos] = useState(defaultPosition);
  const [size, setSize] = useState(defaultSize);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [opacity, setOpacity] = useState(0.98);
  const [zIndex, setZIndex] = useState(105);

  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const isResizing = useRef(false);
  const resizeDir = useRef<string | null>(null);
  const initialResize = useRef({ x: 0, y: 0, w: 0, h: 0, posX: 0, posY: 0 });

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if (!draggable || isMaximized) return;
    isDragging.current = true;
    dragOffset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
    setZIndex((prev) => Math.max(prev + 1, 150));
    document.body.style.userSelect = "none";
  };

  const handleResizeMouseDown = (e: React.MouseEvent, dir: string) => {
    if (!resizable || isMaximized) return;
    e.stopPropagation();
    isResizing.current = true;
    resizeDir.current = dir;
    initialResize.current = {
      x: e.clientX,
      y: e.clientY,
      w: size.width,
      h: size.height,
      posX: pos.x,
      posY: pos.y,
    };
    setZIndex((prev) => Math.max(prev + 1, 150));
    document.body.style.userSelect = "none";
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging.current) {
        const nextX = Math.max(0, Math.min(window.innerWidth - 100, e.clientX - dragOffset.current.x));
        const nextY = Math.max(0, Math.min(window.innerHeight - 50, e.clientY - dragOffset.current.y));
        setPos({ x: nextX, y: nextY });
      } else if (isResizing.current && resizeDir.current) {
        const dx = e.clientX - initialResize.current.x;
        const dy = e.clientY - initialResize.current.y;
        const dir = resizeDir.current;

        let newW = initialResize.current.w;
        let newH = initialResize.current.h;
        let newX = initialResize.current.posX;
        let newY = initialResize.current.posY;

        if (dir.includes("e")) newW = Math.max(minSize.width, initialResize.current.w + dx);
        if (dir.includes("s")) newH = Math.max(minSize.height, initialResize.current.h + dy);
        if (dir.includes("w")) {
          const possibleW = Math.max(minSize.width, initialResize.current.w - dx);
          if (possibleW > minSize.width) {
            newW = possibleW;
            newX = initialResize.current.posX + dx;
          }
        }
        if (dir.includes("n")) {
          const possibleH = Math.max(minSize.height, initialResize.current.h - dy);
          if (possibleH > minSize.height) {
            newH = possibleH;
            newY = initialResize.current.posY + dy;
          }
        }

        setSize({ width: newW, height: newH });
        setPos({ x: newX, y: newY });
      }
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      isResizing.current = false;
      resizeDir.current = null;
      document.body.style.userSelect = "";
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [minSize]);

  const handlePopout = () => {
    if (onPopout) {
      onPopout();
      return;
    }
    // Default multi-window popout via BroadcastChannel
    const popoutUrl = `/terminal/popout?panel=${encodeURIComponent(id)}&title=${encodeURIComponent(title)}`;
    const popup = window.open(popoutUrl, `nur_popout_${id}`, "width=1000,height=750,noopener,noreferrer");
    if (popup) {
      postTerminalSyncMessage({
        type: "WAR_ROOM_ENTER",
        preset: {
          eventId: id,
          title,
          primaryCoords: [26.5667, 56.25],
          linkedTheaters: [],
          shockIntensity: 75,
        },
      });
      if (onClose) onClose();
    }
  };

  if (isMinimized) {
    return (
      <div
        className="fixed bottom-3 right-4 z-[200] bg-slate-900/90 border border-emerald-500/50 rounded-lg px-3 py-1.5 flex items-center gap-2 cursor-pointer shadow-lg hover:border-emerald-400 transition"
        onClick={() => {
          setIsMinimized(false);
          if (onMinimize) onMinimize();
        }}
      >
        <span className="text-xs">{icon}</span>
        <span className="text-xs font-mono text-emerald-400 font-bold truncate max-w-[150px]">{title}</span>
        <span className="text-[10px] text-slate-500 font-mono">▲ EXPAND</span>
      </div>
    );
  }

  const containerStyle: React.CSSProperties = isMaximized
    ? {
        position: "fixed",
        top: 40,
        left: 0,
        width: "100vw",
        height: "calc(100vh - 70px)",
        zIndex: 250,
        opacity,
      }
    : {
        position: "fixed",
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
        zIndex,
        opacity,
      };

  return (
    <div
      style={containerStyle}
      className={`flex flex-col bg-slate-950/95 border border-slate-700/60 rounded-xl shadow-2xl backdrop-blur-xl overflow-hidden transition-[opacity] duration-150 group/modpanel ${className}`}
      onMouseDown={() => setZIndex((prev) => Math.max(prev + 1, 150))}
    >
      {/* Title Bar / Header */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className={`h-9 px-3 flex items-center justify-between border-b border-slate-800 bg-slate-900/80 select-none ${
          draggable && !isMaximized ? "cursor-move" : "cursor-default"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm shrink-0">{icon}</span>
          <span className="text-xs font-mono font-bold text-slate-200 tracking-wide truncate">
            {title}
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded font-mono bg-emerald-950/60 border border-emerald-600/30 text-emerald-400 shrink-0">
            MODULAR
          </span>
        </div>

        {/* Window Controls */}
        <div className="flex items-center gap-1.5 shrink-0" onMouseDown={(e) => e.stopPropagation()}>
          {/* Opacity selector */}
          <div className="hidden sm:flex items-center gap-1 mr-1 text-[10px] font-mono text-slate-400">
            <span className="text-[9px] text-slate-500">α</span>
            <input
              type="range"
              min="0.5"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              className="w-12 h-1 accent-emerald-500 bg-slate-800 rounded cursor-pointer"
              title="Window Opacity"
            />
          </div>

          {/* Minimize */}
          <button
            onClick={() => {
              setIsMinimized(true);
              if (onMinimize) onMinimize();
            }}
            title="Minimize"
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 text-xs font-mono"
          >
            _
          </button>

          {/* Maximize / Restore */}
          <button
            onClick={() => {
              setIsMaximized(!isMaximized);
              if (onMaximize) onMaximize();
            }}
            title={isMaximized ? "Restore" : "Maximize"}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-400 text-xs font-mono"
          >
            {isMaximized ? "❐" : "□"}
          </button>

          {/* Pop-out to external screen */}
          {detachable && (
            <button
              onClick={handlePopout}
              title="Pop-out to Multi-Monitor External Window"
              className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-800 text-slate-400 hover:text-emerald-400 text-xs"
            >
              ⧉
            </button>
          )}

          {/* Close */}
          {closable && (
            <button
              onClick={() => {
                if (onClose) onClose();
              }}
              title="Close Panel"
              className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-950/50 text-slate-400 hover:text-red-400 text-xs font-mono"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Body content */}
      <div className="flex-1 min-h-0 overflow-auto bg-slate-950/70">{children}</div>

      {/* Resize corner handles */}
      {resizable && !isMaximized && (
        <>
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, "se")}
            className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-se-resize z-20 flex items-end justify-end p-0.5 text-slate-600 hover:text-emerald-400 select-none"
          >
            <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor">
              <path d="M6 6H4V4H6V6ZM6 2H4V0H6V2ZM2 6H0V4H2V6Z" />
            </svg>
          </div>
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, "e")}
            className="absolute top-0 right-0 w-1.5 h-full cursor-e-resize z-10"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, "s")}
            className="absolute bottom-0 left-0 w-full h-1.5 cursor-s-resize z-10"
          />
        </>
      )}
    </div>
  );
}
