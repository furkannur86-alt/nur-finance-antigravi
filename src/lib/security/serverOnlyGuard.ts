/**
 * Kale Modu (Fortress) — Server-Only Intellectual Property Barrier
 * Throws immediately if any proprietary server-side quant engine or secret vault
 * is ever accidentally imported or executed in a browser environment.
 */
export function assertServerOnlyModule(moduleName: string): void {
  if (typeof window !== "undefined") {
    throw new Error(
      `[FORTRESS_SERVER_ONLY_VIOLATION] Proprietary module "${moduleName}" cannot execute in browser context.`
    );
  }
}
