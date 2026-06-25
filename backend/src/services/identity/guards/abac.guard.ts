import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IDENTITY_REPOSITORY } from '../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../repositories/identity-repository.port';
import { AbacService } from '../services/abac.service';
import { AuthCookieService } from '../services/auth-cookie.service';
import { TokenService } from '../services/token.service';
import { AbacRequest, AbacSubject } from '../types/abac.types';
import { ABAC_META } from './abac.decorator';

@Injectable()
export class AbacGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly abac: AbacService,
    private readonly token: TokenService,
    private readonly cookies: AuthCookieService,
    @Inject(IDENTITY_REPOSITORY) private readonly repo: IdentityRepositoryPort,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = this.getPolicyRequest(context);

    if (!request) {
      return true;
    }

    const subject = await this.getSubject(context);

    return this.abac.isAllowed(subject, request);
  }

  private getPolicyRequest(context: ExecutionContext): AbacRequest | undefined {
    return this.reflector.get<AbacRequest>(ABAC_META, context.getHandler());
  }

  private async getSubject(context: ExecutionContext): Promise<AbacSubject> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.cookies.getAccessToken(request);
    const fingerprint = this.cookies.getTokenFingerprint(request);
    const payload = this.token.getPayload<TokenPayload>(token, fingerprint);

    await this.assertUserAllowed(payload.sub);

    return {
      userId: payload.sub,
      roleCodes: payload.roleCodes ?? [],
      attributes: payload.attributes ?? {},
    };
  }

  private async assertUserAllowed(userId: string): Promise<void> {
    if (!(await this.repo.isUserAllowed(userId))) {
      throw new UnauthorizedException('Tài khoản đã bị khóa');
    }
  }
}

interface TokenPayload {
  sub: string;
  roleCodes?: string[];
  attributes?: Record<string, unknown>;
}
