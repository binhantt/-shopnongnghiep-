export interface EncryptDto {
  plaintext: string;
  aad?: string;
}

export interface DecryptDto {
  aad?: string;
  payload: {
    algorithm: string;
    ciphertext: string;
    encryptedDek: string;
    iv: string;
    keyId: string;
    tag: string;
  };
}
