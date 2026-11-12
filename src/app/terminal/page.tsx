"use client";

/**
 * Kanonik /terminal sayfasi.
 * /terminal/free ve /terminal/pro next.config.ts uzerinden buraya 308 yonlendirilir.
 * ?arc={arcId} parametresi Triple-Sync tetikler (globe + chart + AI paneli senkronize).
 */

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useIDEStore } from "@/stores/useIDEStore";
import ProTerminal from "./pro/page";

export default function TerminalPage() {
  const searchParams = useSearchParams();
  const setTripleSyncTarget = useIDEStore((s) => s.setTripleSyncTarget);
  const setActiveView = useIDEStore((s) => s.setActiveView);

  useEffect(() => {
    const arcId = searchParams.get("arc");
    if (arcId) {
      // Triple-Sync: arc parametresi globe + chart + AI panelini senkronize eder
      // Varsayilan koordinat ve ticker; gercek veri arc katalogundan gelecek
      setTripleSyncTarget(arcId, [0, 0], []);
      setActiveView("geopolitics");
    }
  }, [searchParams, setTripleSyncTarget, setActiveView]);

  return <ProTerminal />;
}
