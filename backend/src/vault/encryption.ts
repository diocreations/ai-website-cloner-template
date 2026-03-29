import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

export interface EncryptedPayload {
  encrypted: string;
  iv: string;
  authTag: string;
}

/**
 * Encrypt plaintext using AES-256-GCM.
 * @param plaintext - The string to encrypt
 * @param key - Hex-encoded 32-byte (64-char) encryption key from env.ENCRYPTION_KEY
 * @returns Encrypted payload with hex-encoded ciphertext, IV, and auth tag
 */
export function encrypt(plaintext: string, key: string): EncryptedPayload {
  const keyBuffer = Buffer.from(key, "hex");
  if (keyBuffer.length !== 32) {
    throw new Error(
      `Encryption key must be exactly 32 bytes (64 hex chars), got ${keyBuffer.length} bytes`
    );
  }

  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, keyBuffer, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  let encrypted = cipher.update(plaintext, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag();

  return {
    encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

/**
 * Decrypt AES-256-GCM encrypted data back to plaintext.
 * @param encrypted - Hex-encoded ciphertext
 * @param iv - Hex-encoded initialization vector
 * @param authTag - Hex-encoded GCM authentication tag
 * @param key - Hex-encoded 32-byte encryption key
 * @returns Decrypted plaintext string
 */
export function decrypt(
  encrypted: string,
  iv: string,
  authTag: string,
  key: string
): string {
  const keyBuffer = Buffer.from(key, "hex");
  if (keyBuffer.length !== 32) {
    throw new Error(
      `Encryption key must be exactly 32 bytes (64 hex chars), got ${keyBuffer.length} bytes`
    );
  }

  const decipher = createDecipheriv(
    ALGORITHM,
    keyBuffer,
    Buffer.from(iv, "hex"),
    { authTagLength: AUTH_TAG_LENGTH }
  );
  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
