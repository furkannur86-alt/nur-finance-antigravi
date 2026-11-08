/**
 * NUR FINANCE — CLIENT-SIDE API-KEY VAULT
 *
 * Zero-knowledge vault for third-party broker/exchange API credentials.
 * PBKDF2(210k, SHA-256) → AES-256-GCM. Keys never leave the browser.
 *
 * Wire format (base64-encoded):
 *   [ salt (16 B) | iv (12 B) | ciphertext (N B) | tag (16 B, appended by subtle.encrypt) ]
 *
 * SSR-safe: every `window`/`localStorage` reference is guarded. On the server
 * this module exposes the same API but the browser-only operations throw or
 * return `null` so Next.js SSR rendering does not crash.
 *
 * @see src/lib/crypto/wallet-gateway.ts — sister primitives used for on-chain
 *      wallet signing. This vault intentionally duplicates (rather than
 *      imports) the AES-GCM routine because:
 *        1. API-key use-case warrants a higher iteration count (210k vs 100k).
 *        2. Wallet signing and API-key storage must remain independently
 *           auditable — compromise of one path must not implicate the other.
 */

const VAULT_PREFIX = "nur:vault:";
const PBKDF2_ITERATIONS = 210_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

function assertBrowserCrypto(): SubtleCrypto {
  if (typeof window === "undefined") {
    throw new Error("api-key-vault: browser-only (SSR path invoked)");
  }
  const subtle = window.crypto?.subtle;
  if (!subtle) {
    throw new Error("api-key-vault: Web Crypto API unavailable in this browser");
  }
  return subtle;
}

async function deriveKey(
  subtle: SubtleCrypto,
  passphrase: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    "raw",
    enc.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );
  // Re-wrap salt in a fresh ArrayBuffer-backed view so lib.dom's strict
  // BufferSource = ArrayBufferView<ArrayBuffer> signature is satisfied.
  const saltBuf = new Uint8Array(salt.length);
  saltBuf.set(salt);
  return subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuf,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Encrypts a plaintext string under a user-supplied passphrase.
 * Output is self-contained: salt + iv + ciphertext+tag, base64-encoded.
 */
export async function encryptKey(plaintext: string, passphrase: string): Promise<string> {
  const subtle = assertBrowserCrypto();
  const salt = window.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveKey(subtle, passphrase, salt);
  const ct = await subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(plaintext),
  );
  const ctBytes = new Uint8Array(ct);
  const combined = new Uint8Array(salt.length + iv.length + ctBytes.length);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(ctBytes, salt.length + iv.length);
  return toBase64(combined);
}

/**
 * Decrypts a ciphertext produced by {@link encryptKey}. Throws on tampered
 * data or a wrong passphrase (AES-GCM integrity check failure).
 */
export async function decryptKey(ciphertext: string, passphrase: string): Promise<string> {
  const subtle = assertBrowserCrypto();
  const combined = fromBase64(ciphertext);
  if (combined.length < SALT_BYTES + IV_BYTES + 16) {
    throw new Error("api-key-vault: ciphertext too short / malformed");
  }
  const salt = combined.slice(0, SALT_BYTES);
  const iv = combined.slice(SALT_BYTES, SALT_BYTES + IV_BYTES);
  const body = combined.slice(SALT_BYTES + IV_BYTES);
  const key = await deriveKey(subtle, passphrase, salt);
  const pt = await subtle.decrypt({ name: "AES-GCM", iv }, key, body);
  return new TextDecoder().decode(pt);
}

/**
 * Encrypts `plaintext` and persists it in localStorage under
 * `nur:vault:<name>`. No-op on the server.
 */
export async function storeKey(
  name: string,
  plaintext: string,
  passphrase: string,
): Promise<void> {
  if (typeof window === "undefined") return;
  const encrypted = await encryptKey(plaintext, passphrase);
  window.localStorage.setItem(VAULT_PREFIX + name, encrypted);
}

/**
 * Loads and decrypts a key previously stored with {@link storeKey}.
 * Returns `null` on SSR or when no entry exists. Throws on wrong passphrase.
 */
export async function loadKey(name: string, passphrase: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const encrypted = window.localStorage.getItem(VAULT_PREFIX + name);
  if (!encrypted) return null;
  return decryptKey(encrypted, passphrase);
}

/**
 * Returns the names of all keys currently in the vault. Never exposes
 * plaintext or ciphertext — names only. Returns `[]` on SSR.
 */
export function listKeys(): string[] {
  if (typeof window === "undefined") return [];
  const out: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(VAULT_PREFIX)) out.push(k.slice(VAULT_PREFIX.length));
  }
  return out;
}

/**
 * Removes a single key entry from the vault. No-op on SSR or when missing.
 */
export function clearKey(name: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(VAULT_PREFIX + name);
}
