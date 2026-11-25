"use client";

import React from "react";

export interface TabItem {
  key: string;
  label: string;
  icon?: string;
  badge?: string | number;
}

export interface TabBarProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (key: string) => void;
  variant?: "pills" | "underline" | "terminal";
  className?: string;
}

export default function TabBar({
  tabs,
  activeTab,
  onTabChange,
  variant = "terminal",
  className = "",
}: TabBarProps) {
  if (variant === "pills") {
    return (
      <div className={`flex items-center gap-1.5 p-1 bg-slate-950/80 border border-slate-800 rounded-lg ${className}`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`px-3 py-1 text-xs font-mono rounded-md transition-all flex items-center gap-1.5 ${
                isActive
                  ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-900"
              }`}
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Default: Bloomberg terminal tab bar
  return (
    <div
      className={`flex items-center gap-1 border-b border-slate-800/80 px-2 select-none overflow-x-auto ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`px-3 py-2 text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 border-b-2 -mb-[1px] ${
              isActive
                ? "border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20"
                : "border-transparent text-slate-400 hover:text-white hover:border-slate-700"
            }`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${isActive ? "bg-cyan-500/30 text-cyan-200" : "bg-slate-800 text-slate-400"}`}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
