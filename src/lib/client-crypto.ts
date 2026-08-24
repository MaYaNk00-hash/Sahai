/**
 * Client-side encryption primitives (Web Crypto API, AES-GCM 256-bit).
 * Everything here only runs in the browser — never imported into a Server
 * Component, only ever called from "use client" code.
 */

const KEY_ALGO: AesKeyGenParams = { name: "AES-GCM", length: 256 };
const IV_BYTES = 12;

export interface EncryptedPayload {
  iv: string; // base64
  ciphertext: string; // base64
}

/** Chunked so it doesn't blow the call stack via spread on large buffers (document images). */
function bufToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBuf(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export function generateKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(KEY_ALGO, true, ["encrypt", "decrypt"]);
}

export function exportKeyRaw(key: CryptoKey): Promise<ArrayBuffer> {
  return crypto.subtle.exportKey("raw", key);
}

export function importKeyRaw(raw: ArrayBuffer): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", raw, KEY_ALGO, true, ["encrypt", "decrypt"]);
}

export async function encryptBytes(key: CryptoKey, bytes: ArrayBuffer): Promise<EncryptedPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes);
  return { iv: bufToBase64(iv.buffer), ciphertext: bufToBase64(ciphertext) };
}

export async function decryptBytes(key: CryptoKey, payload: EncryptedPayload): Promise<ArrayBuffer> {
  const iv = new Uint8Array(base64ToBuf(payload.iv));
  const ciphertext = base64ToBuf(payload.ciphertext);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
}

export async function encryptJSON(key: CryptoKey, data: unknown): Promise<EncryptedPayload> {
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  return encryptBytes(key, encoded.buffer as ArrayBuffer);
}

export async function decryptJSON<T>(key: CryptoKey, payload: EncryptedPayload): Promise<T> {
  const decrypted = await decryptBytes(key, payload);
  return JSON.parse(new TextDecoder().decode(decrypted)) as T;
}

export { bufToBase64, base64ToBuf };
