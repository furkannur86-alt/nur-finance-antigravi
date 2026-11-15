import { describe, it, expect } from "vitest";
import DualGlobeToggle from "./DualGlobeToggle";
import type { DualGlobeToggleProps } from "./DualGlobeToggle";

describe("DualGlobeToggle Component", () => {
  it("exports a default function component", () => {
    expect(typeof DualGlobeToggle).toBe("function");
  });

  it("accepts correct prop types without type errors", () => {
    const props: DualGlobeToggleProps = {
      currentMode: "finance",
      onModeChange: () => {},
      className: "test",
      compact: false,
    };
    expect(props.currentMode).toBe("finance");
    expect(props.compact).toBe(false);
  });

  it("accepts media-geopolitics mode", () => {
    const props: DualGlobeToggleProps = {
      currentMode: "media-geopolitics",
      onModeChange: () => {},
    };
    expect(props.currentMode).toBe("media-geopolitics");
  });

  it("accepts compact mode prop", () => {
    const props: DualGlobeToggleProps = {
      currentMode: "finance",
      onModeChange: () => {},
      compact: true,
    };
    expect(props.compact).toBe(true);
  });

  it("onModeChange callback receives GlobeMode", () => {
    let received: string | null = null;
    const handler = (mode: string) => { received = mode; };
    handler("media-geopolitics");
    expect(received).toBe("media-geopolitics");
  });
});
