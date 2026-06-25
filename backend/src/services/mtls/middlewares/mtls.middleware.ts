import {
  ForbiddenException,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { getMtlsRuntimeConfig } from '../config/mtls.config';
import type { MtlsClientCertificate } from '../types/mtls.types';

type MtlsRequest = Request & { mtls?: MtlsClientCertificate };

@Injectable()
export class MtlsMiddleware implements NestMiddleware {
  use(request: MtlsRequest, _response: Response, next: NextFunction): void {
    const config = getMtlsRuntimeConfig();

    if (!config.enabled || this.isExcluded(request.path, config.excludedPaths)) {
      next();
      return;
    }

    const certificate =
      config.mode === 'proxy'
        ? this.getProxyCertificate(request, config.proxyHeaders)
        : this.getDirectCertificate(request);

    if (!certificate) {
      throw new UnauthorizedException('Thiếu chứng chỉ client mTLS');
    }

    if (!certificate.authorized) {
      throw new ForbiddenException(
        certificate.authorizationError ??
          'Chứng chỉ client mTLS không được tin cậy',
      );
    }

    request.mtls = certificate;
    next();
  }

  private getDirectCertificate(request: Request): MtlsClientCertificate | null {
    const socket = request.socket as unknown as {
      authorizationError?: Error | string;
      authorized?: boolean;
      getPeerCertificate?: (detailed?: boolean) => {
        fingerprint?: string;
        issuer?: unknown;
        raw?: Buffer;
        subject?: unknown;
      };
    };
    const peerCertificate = socket.getPeerCertificate?.(true);

    if (!peerCertificate || Object.keys(peerCertificate).length === 0) {
      return null;
    }

    return {
      authorizationError: socket.authorizationError
        ? String(socket.authorizationError)
        : undefined,
      authorized: Boolean(socket.authorized),
      fingerprint: peerCertificate.fingerprint,
      issuer: peerCertificate.issuer,
      mode: 'direct',
      raw: peerCertificate.raw,
      subject: peerCertificate.subject,
    };
  }

  private getProxyCertificate(
    request: Request,
    headers: string[],
  ): MtlsClientCertificate | null {
    const headerValue = headers
      .map((header) => request.header(header))
      .find((value) => value?.trim());

    if (!headerValue) {
      return null;
    }

    const verification = request.header('x-client-verify')?.toUpperCase();
    const authorized = !verification || verification === 'SUCCESS';

    return {
      authorized,
      authorizationError: authorized
        ? undefined
        : `Proxy mTLS verify failed: ${verification}`,
      fingerprint: request.header('x-client-cert-fingerprint') ?? undefined,
      mode: 'proxy',
      raw: headerValue,
    };
  }

  private isExcluded(path: string, excludedPaths: string[]): boolean {
    return excludedPaths.some(
      (excludedPath) => path === excludedPath || path.startsWith(excludedPath),
    );
  }
}
