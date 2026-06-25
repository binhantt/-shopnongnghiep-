export interface MtlsClientCertificate {
  authorized: boolean;
  authorizationError?: string;
  fingerprint?: string;
  issuer?: unknown;
  mode: 'direct' | 'proxy';
  raw?: unknown;
  subject?: unknown;
}
