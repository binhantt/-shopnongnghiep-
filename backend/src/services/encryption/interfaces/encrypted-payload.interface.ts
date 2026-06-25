export interface EncryptedPayload {
  algorithm: 'AES-256-GCM';
  ciphertext: string;
  encryptedDek: string;
  iv: string;
  keyId: string;
  tag: string;
}
