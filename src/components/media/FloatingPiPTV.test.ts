import { describe, it, expect } from "vitest";
import FloatingPiPTV from "./FloatingPiPTV";

describe("FloatingPiPTV Component Architecture", () => {
  it("exports FloatingPiPTV as default export function", () => {
    expect(FloatingPiPTV).toBeDefined();
    expect(typeof FloatingPiPTV).toBe("function");
  });
});

