/**
 * NUR Finance v8.3 — Singleton BroadcastChannel ("nur_terminal_sync_v5")
 * Enables multi-monitor Triple-Sync, War-Room telemetry deltas, and editorial pushes
 * without relying on `window.opener` (preserves `noopener` popout security).
 */

import type { PanelView } from "@/types";

export interface EventWarRoomPreset {
  eventId: string;
  title: string;
  primaryCoords: [number, number];
  linkedTheaters: Array<{ id: string; label: string; lat: number; lon: number }>;
  shockIntensity: number;
}

export type TerminalSyncMessage =
  | { type: "SYMBOL_SYNC"; symbol: string }
  | { type: "ARC_SYNC"; arcId: string; coords: [number, number] | null }
  | { type: "TRIPLE_SYNC"; arcId: string; coords: [number, number]; tickers: string[] }
  | { type: "CHOREOGRAPHY_SYNC"; symbol: string; primaryView: PanelView }
  | { type: "WAR_ROOM_ENTER"; preset: EventWarRoomPreset }
  | { type: "EVENT_TELEMETRY_DELTA"; eventId: string; assetDeltas: Record<string, number>; updatedAtUnix: number }
  | {
      type: "EDITORIAL_VIDEO_PUSH";
      eventId: string;
      clipId: string;
      title: string;
      mediaUrl: string;
      publishedAt: string;
      deskAuthor?: string;
    }
  | { type: "VIX_REGIME_SYNC"; vix: number; regimeShift: boolean }
  | { type: "POPOUT_OPENED"; windowKey: string; view: PanelView }
  | { type: "POPOUT_CLOSED"; windowKey: string };

export const TERMINAL_SYNC_CHANNEL_NAME = "nur_terminal_sync_v5";

let sharedChannel: BroadcastChannel | null = null;

export function getTerminalSyncChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return null;
  }
  if (!sharedChannel) {
    sharedChannel = new BroadcastChannel(TERMINAL_SYNC_CHANNEL_NAME);
  }
  return sharedChannel;
}

export function postTerminalSyncMessage(message: TerminalSyncMessage): void {
  try {
    const channel = getTerminalSyncChannel();
    channel?.postMessage(message);
  } catch {
    // Non-blocking in restricted browser contexts
  }
}

export function subscribeTerminalSync(
  handler: (message: TerminalSyncMessage) => void,
): () => void {
  const channel = getTerminalSyncChannel();
  if (!channel) return () => {};

  const listener = (event: MessageEvent<TerminalSyncMessage>) => {
    if (event.data && typeof event.data.type === "string") {
      handler(event.data);
    }
  };
  channel.addEventListener("message", listener);
  return () => {
    channel.removeEventListener("message", listener);
  };
}

