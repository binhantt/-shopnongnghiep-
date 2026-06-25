import { createHash, randomBytes } from 'crypto';

export function getRandomBytes(size: number): Buffer {
  return randomBytes(size);
}

export function toBase64(value: Buffer): string {
  return value.toString('base64');
}

export function fromBase64(value: string): Buffer {
  return Buffer.from(value, 'base64');
}

export function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}
