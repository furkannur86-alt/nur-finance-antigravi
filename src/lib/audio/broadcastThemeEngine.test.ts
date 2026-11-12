import { describe, it, expect } from "vitest";
import { BroadcastThemeEngine, broadcastThemeEngine } from "./broadcastThemeEngine";

describe("BroadcastThemeEngine", () => {
  it("initializes with default options in stopped state", () => {
    const engine = new BroadcastThemeEngine();
    expect(engine.getState()).toBe("STOPPED");
  });

  it("handles mute and unmute toggles safely without errors", () => {
    const engine = new BroadcastThemeEngine({ bpm: 84 });
    expect(() => {
      engine.setMuted(true);
      engine.setMuted(false);
    }).not.toThrow();
  });

  it("safely handles ambient loop start and stop in non-browser env", () => {
    const engine = new BroadcastThemeEngine();
    expect(() => {
      engine.startAmbientLoop();
      engine.stopAmbientLoop();
    }).not.toThrow();
  });

  it("safely handles breaking news sonar trigger with fallback callback", () => {
    const engine = new BroadcastThemeEngine();
    let completed = false;
    engine.playBreakingNewsSonar(() => {
      completed = true;
    });
    expect(completed).toBe(true);
  });

  it("exports a global singleton broadcastThemeEngine", () => {
    expect(broadcastThemeEngine).toBeDefined();
    expect(broadcastThemeEngine.getState()).toBe("STOPPED");
  });
});

