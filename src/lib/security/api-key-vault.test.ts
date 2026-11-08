//               `npx vitest` is wired up by CI. Type-checking is disabled
//               to keep `tsc --noEmit` green until then.
import { describe, it, expect, beforeEach, vi } from "vitest";

// ───────────────────────────────────────────────────────────────────────
// localStorage shim (vitest's jsdom env already provides one; this file
// is defensive for the `node` env too).
// ───────────────────────────────────────────────────────────────────────
function installBrowserGlobals() {
  const store = new Map<string, string>();
  const localStorageMock = {
    getItem: (k: string) => (store.has(k) ? (store.get(k) as string) : null),
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
  };
  (globalThis as any).window = globalThis;
  (globalThis as any).localStorage = localStorageMock;
  (globalThis as any).window.localStorage = localStorageMock;
  // webcrypto is already on globalThis.crypto in Node 20+
  if (!(globalThis as any).window.crypto) {
    (globalThis as any).window.crypto = (globalThis as any).crypto;
  }
}

describe("api-key-vault", () => {
  beforeEach(() => {
    installBrowserGlobals();
    (globalThis as any).localStorage.clear();
  });

  it("round-trips plaintext via encryptKey / decryptKey", async () => {
    const mod = await import("./api-key-vault");
    const ciphertext = await mod.encryptKey("sk-live-ABC123", "correct-horse");
    expect(typeof ciphertext).toBe("string");
    expect(ciphertext.length).toBeGreaterThan(0);
    const roundtrip = await mod.decryptKey(ciphertext, "correct-horse");
    expect(roundtrip).toBe("sk-live-ABC123");
  });

  it("throws when decrypted with the wrong passphrase", async () => {
    const mod = await import("./api-key-vault");
    const ciphertext = await mod.encryptKey("sk-live-XYZ", "right");
    await expect(mod.decryptKey(ciphertext, "wrong")).rejects.toBeDefined();
  });

  it("storeKey → loadKey round-trip writes to localStorage under nur:vault: prefix", async () => {
    const mod = await import("./api-key-vault");
    await mod.storeKey("binance", "secret-token", "pw");
    expect((globalThis as any).localStorage.getItem("nur:vault:binance")).not.toBeNull();
    expect(mod.listKeys()).toContain("binance");
    const loaded = await mod.loadKey("binance", "pw");
    expect(loaded).toBe("secret-token");
    mod.clearKey("binance");
    expect(mod.listKeys()).not.toContain("binance");
  });

  it("is SSR-safe: listKeys returns [] when window is undefined", async () => {
    vi.resetModules();
    const originalWindow = (globalThis as any).window;
    // simulate SSR: no `window` on the global
    delete (globalThis as any).window;
    const mod = await import("./api-key-vault");
    expect(mod.listKeys()).toEqual([]);
    expect(await mod.loadKey("whatever", "pw")).toBeNull();
    // storeKey/clearKey must not throw on SSR
    await expect(mod.storeKey("x", "y", "z")).resolves.toBeUndefined();
    expect(() => mod.clearKey("x")).not.toThrow();
    (globalThis as any).window = originalWindow;
  });
});
