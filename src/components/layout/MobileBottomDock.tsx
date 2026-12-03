"use client";

import { useIDEStore } from "@/stores/useIDEStore";
import type { PanelView } from "@/types";

const DOCK_ITEMS: ReadonlyArray<{ id: PanelView; icon: string; label: string }> = [
  { id: "dashboard", icon: "📊", label: "Desk" },
  { id: "charts", icon: "📈", label: "Charts" },
  { id: "geopolitics", icon: "🌍", label: "3D Earth" },
  { id: "fcds-command", icon: "🛡️", label: "Cyber" },
  { id: "pricing", icon: "💳", label: "Plans" },
];

/**
 * Mobile / Tablet Bottom Dock (hidden on desktop >= md)
 * Gives iPhone & Android PWA users native-app thumb navigation.
 */
export default function MobileBottomDock() {
  const activeView = useIDEStore((s) => s.activeView);
  const setActiveView = useIDEStore((s) => s.setActiveView);
  const toggleSidebar = useIDEStore((s) => s.toggleSidebar);

  return (
    <nav
      aria-label="Mobile Terminal Navigation"
      className="md:hidden shrink-0 border-t border-slate-800 bg-[#050811]/95 backdrop-blur-md px-1 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] z-40"
    >
      <div className="grid grid-cols-6 gap-0.5">
        {DOCK_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-mono transition-colors ${
                active
                  ? "text-emerald-300 bg-emerald-500/15 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <span className="text-sm leading-none">{item.icon}</span>
              <span className="mt-0.5 truncate">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={toggleSidebar}
          className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-mono text-slate-400 hover:text-white transition-colors"
        >
          <span className="text-sm leading-none">☰</span>
          <span className="mt-0.5">Menu</span>
        </button>
      </div>
    </nav>
  );
}
