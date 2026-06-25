import { readFileSync } from 'fs';
import type { HttpsOptions } from '@nestjs/common/interfaces/external/https-options.interface';
import { getEnv } from '../../../shared/env';

export type MtlsMode = 'direct' | 'proxy';

export interface MtlsRuntimeConfig {
  enabled: boolean;
  excludedPaths: string[];
  mode: MtlsMode;
  proxyHeaders: string[];
  rejectUnauthorized: boolean;
}

export function getMtlsRuntimeConfig(): MtlsRuntimeConfig {
  return {
    enabled: getBooleanEnv('MTLS_ENABLED', false),
    excludedPaths: getEnv('MTLS_EXCLUDED_PATHS')
      .split(',')
      .map((path) => path.trim())
      .filter(Boolean),
    mode: getMtlsMode(),
    proxyHeaders: getEnv(
      'MTLS_PROXY_HEADERS',
      'x-forwarded-client-cert,x-client-cert,x-client-cert-fingerprint,ssl-client-cert',
    )
      .split(',')
      .map((header) => header.trim().toLowerCase())
      .filter(Boolean),
    rejectUnauthorized: getBooleanEnv('MTLS_REJECT_UNAUTHORIZED', true),
  };
}

export function getMtlsHttpsOptions(): HttpsOptions | undefined {
  const mtlsEnabled = getBooleanEnv('MTLS_ENABLED', false);
  const tlsEnabled = getBooleanEnv('TLS_ENABLED', false);

  if (!mtlsEnabled && !tlsEnabled) {
    return undefined;
  }

  const serverKeyPath = getEnv('MTLS_SERVER_KEY_PATH').trim();
  const serverCertPath = getEnv('MTLS_SERVER_CERT_PATH').trim();
  const caCertPath = getEnv('MTLS_CA_CERT_PATH').trim();

  if (!serverKeyPath || !serverCertPath) {
    return undefined;
  }

  return {
    ca: caCertPath ? readFileSync(caCertPath) : undefined,
    cert: readFileSync(serverCertPath),
    key: readFileSync(serverKeyPath),
    rejectUnauthorized:
      mtlsEnabled && getBooleanEnv('MTLS_REJECT_UNAUTHORIZED', true),
    requestCert: mtlsEnabled,
  };
}

function getMtlsMode(): MtlsMode {
  return getEnv('MTLS_MODE', 'direct').toLowerCase() === 'proxy'
    ? 'proxy'
    : 'direct';
}

function getBooleanEnv(name: string, fallback: boolean): boolean {
  const value = getEnv(name).trim().toLowerCase();

  if (!value) {
    return fallback;
  }

  return ['1', 'true', 'yes', 'on'].includes(value);
}
