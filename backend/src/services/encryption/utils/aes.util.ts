import { createCipheriv, createDecipheriv } from 'crypto';
import { fromBase64, getRandomBytes, toBase64 } from './crypto.util';

const ALGORITHM = 'aes-256-gcm';
const IV_SIZE = 12;

export interface AesEncryptedData {
  ciphertext: string;
  iv: string;
  tag: string;
}

export function encryptAesGcm(
  plaintext: string | Buffer,
  key: Buffer,
  aad?: string,
): AesEncryptedData {
  const iv = getRandomBytes(IV_SIZE);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  if (aad) {
    cipher.setAAD(Buffer.from(aad));
  }

  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);

  return {
    ciphertext: toBase64(encrypted),
    iv: toBase64(iv),
    tag: toBase64(cipher.getAuthTag()),
  };
}

export function decryptAesGcm(
  input: AesEncryptedData,
  key: Buffer,
  aad?: string,
): Buffer {
  const decipher = createDecipheriv(ALGORITHM, key, fromBase64(input.iv));

  if (aad) {
    decipher.setAAD(Buffer.from(aad));
  }

  decipher.setAuthTag(fromBase64(input.tag));

  return Buffer.concat([
    decipher.update(fromBase64(input.ciphertext)),
    decipher.final(),
  ]);
}
