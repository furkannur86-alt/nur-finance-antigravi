"use client";

import React, { ReactNode } from "react";

export interface PanelShellProps {
  title: string;
  icon?: string;
  badge?: string;
  badgeColor?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export default function PanelShell({
  title,
  icon = "📊",
  badge,
  badgeColor = "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  subtitle,
  actions,
  children,
  className = "",
  contentClassName = "",
}: PanelShellProps) {
  return (
    <div
      className={`flex flex-col h-full w-full bg-[#070c18] border border-slate-800/80 rounded-lg overflow-hidden select-none ${className}`}
    >
      {/* Institutional Bloomberg-style Header */}
      <header className="px-3 py-2 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-[#070c18] border-b border-slate-800/80 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-base select-none shrink-0">{icon}</span>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-white truncate">
                {title}
              </h2>
              {badge && (
                <span
                  className={`text-[9px] font-mono font-extrabold px-1.5 py-0.2 rounded border ${badgeColor}`}
                >
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <span className="text-[10px] text-slate-400 font-mono truncate">
                {subtitle}
              </span>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-1.5 shrink-0">
            {actions}
          </div>
        )}
      </header>

      {/* Main Body */}
      <div className={`flex-1 overflow-auto custom-scroll p-3 ${contentClassName}`}>
        {children}
      </div>
    </div>
  );
}
