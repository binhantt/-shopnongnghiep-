import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CookieOptions } from 'express';
import type { Request, Response } from 'express';
import { getEnv } from '../../../shared/env';
import type { AuthSessionDto } from '../dto/auth.dto';
import { TokenService } from './token.service';

@Injectable()
export class AuthCookieService {
  constructor(private readonly token: TokenService) {}

  getFingerprint(request: Request, response: Response): string {
    const value = this.getCookie(request, 'token_fingerprint');

    if (value) {
      return value;
    }

    return this.setFingerprint(response);
  }

  getAccessToken(request: Request): string {
    return (
      this.getCookie(request, 'access_token') ?? this.getBearerToken(request)
    );
  }

  getTokenFingerprint(request: Request): string {
    const fingerprint =
      this.getCookie(request, 'token_fingerprint') ??
      this.getHeader(request, 'x-token-fingerprint');

    if (!fingerprint) {
      throw new UnauthorizedException('Thieu chu ky thiet bi');
    }

    return fingerprint;
  }

  getRefreshToken(request: Request): string {
    const token = this.getCookie(request, 'refresh_token');

    if (!token) {
      throw new UnauthorizedException('Thieu refresh token');
    }

    return token;
  }

  getUserId(request: Request): string {
    const accessToken = this.getAccessToken(request);
    const fingerprint = this.getTokenFingerprint(request);
    const payload = this.token.getPayload<TokenPayload>(
      accessToken,
      fingerprint,
    );

    return payload.sub;
  }

  setSession(response: Response, session: AuthSessionDto): void {
    this.setCookie(
      response,
      'access_token',
      session.accessToken,
      this.getAccessAge(),
    );
    this.setCookie(
      response,
      'refresh_token',
      session.refreshToken,
      this.getRefreshAge(),
    );
  }

  clearSession(response: Response): void {
    this.clearCookie(response, 'access_token');
    this.clearCookie(response, 'refresh_token');
    this.clearCookie(response, 'token_fingerprint');
  }

  private setFingerprint(response: Response): string {
    const fingerprint = this.token.getFingerprint();

    this.setCookie(
      response,
      'token_fingerprint',
      fingerprint,
      this.getRefreshAge(),
    );

    return fingerprint;
  }

  private getBearerToken(request: Request): string {
    const header = request.headers.authorization;

    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Thieu access token');
    }

    return header.replace('Bearer ', '');
  }

  private getHeader(request: Request, name: string): string | undefined {
    const value = request.headers[name];

    return Array.isArray(value) ? value[0] : value;
  }

  private getCookie(request: Request, name: string): string | undefined {
    const cookies = request.headers.cookie?.split('; ') ?? [];
    const cookie = cookies.find((item) => item.startsWith(`${name}=`));

    return cookie
      ? decodeURIComponent(cookie.split('=').slice(1).join('='))
      : undefined;
  }

  private setCookie(
    response: Response,
    name: string,
    value: string,
    maxAge: number,
  ): void {
    response.cookie(name, value, {
      ...this.getCookieOptions(),
      maxAge,
    });
  }

  private clearCookie(response: Response, name: string): void {
    response.clearCookie(name, this.getCookieOptions());
  }

  private getCookieOptions(): CookieOptions {
    const secure = getEnv('COOKIE_SECURE', 'false') === 'true';
    const sameSite = getEnv('COOKIE_SAME_SITE', secure ? 'none' : 'lax');

    return {
      httpOnly: true,
      sameSite: this.getSameSite(sameSite),
      secure,
      path: '/',
    };
  }

  private getSameSite(value: string): CookieOptions['sameSite'] {
    const sameSite = value.toLowerCase();

    if (sameSite === 'none' || sameSite === 'strict') {
      return sameSite;
    }

    return 'lax';
  }

  private getAccessAge(): number {
    return Number(getEnv('JWT_TTL_SECONDS', '900')) * 1000;
  }

  private getRefreshAge(): number {
    return Number(getEnv('REFRESH_TOKEN_TTL_SECONDS', '604800')) * 1000;
  }
}

interface TokenPayload {
  sub: string;
}
