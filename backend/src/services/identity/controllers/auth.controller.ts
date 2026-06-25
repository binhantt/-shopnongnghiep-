import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import type {
  AuthResponseDto,
  AuthSessionDto,
  EmailLoginDto,
  EmailRegisterDto,
  GoogleLoginDto,
} from '../dto/auth.dto';
import {
  EmailLoginPipe,
  EmailRegisterPipe,
  GoogleLoginPipe,
} from '../pipes/auth-body.pipe';
import { LoginByEmailCommand } from '../commands/login-by-email.command';
import { LoginByEmailHandler } from '../commands/handlers/login-by-email.handler';
import { LoginByGoogleHandler } from '../commands/handlers/login-by-google.handler';
import { LogoutHandler } from '../commands/handlers/logout.handler';
import { RefreshSessionHandler } from '../commands/handlers/refresh-session.handler';
import { RegisterByEmailHandler } from '../commands/handlers/register-by-email.handler';
import { LoginByGoogleCommand } from '../commands/login-by-google.command';
import { LogoutCommand } from '../commands/logout.command';
import { RefreshSessionCommand } from '../commands/refresh-session.command';
import { RegisterByEmailCommand } from '../commands/register-by-email.command';
import { AuthCookieService } from '../services/auth-cookie.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly cookies: AuthCookieService,
    private readonly loginByEmailHandler: LoginByEmailHandler,
    private readonly loginByGoogleHandler: LoginByGoogleHandler,
    private readonly logoutHandler: LogoutHandler,
    private readonly refreshSessionHandler: RefreshSessionHandler,
    private readonly registerByEmailHandler: RegisterByEmailHandler,
  ) {}

  @Post('register')
  registerByEmail(
    @Body(EmailRegisterPipe) body: EmailRegisterDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponseDto> {
    return this.createSession(request, response, (fingerprint) =>
      this.registerByEmailHandler.execute(
        new RegisterByEmailCommand(body, fingerprint),
      ),
    );
  }

  @Post('login')
  loginByEmail(
    @Body(EmailLoginPipe) body: EmailLoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponseDto> {
    return this.createSession(request, response, (fingerprint) =>
      this.loginByEmailHandler.execute(
        new LoginByEmailCommand(body, fingerprint),
      ),
    );
  }

  @Post('google')
  loginByGoogle(
    @Body(GoogleLoginPipe) body: GoogleLoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponseDto> {
    return this.createSession(request, response, (fingerprint) =>
      this.loginByGoogleHandler.execute(
        new LoginByGoogleCommand(body, fingerprint),
      ),
    );
  }

  @Post('refresh')
  refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponseDto> {
    return this.refreshCurrentSession(request, response);
  }

  @Post('logout')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ ok: true }> {
    try {
      await this.logoutHandler.execute(
        new LogoutCommand(this.cookies.getRefreshToken(request)),
      );
    } catch {
      // Logout must clear browser session even when the refresh token is gone.
    }

    this.cookies.clearSession(response);

    return { ok: true };
  }

  private async createSession(
    request: Request,
    response: Response,
    create: (fingerprint: string) => Promise<AuthSessionDto>,
  ): Promise<AuthResponseDto> {
    const fingerprint = this.cookies.getFingerprint(request, response);
    const session = await create(fingerprint);

    this.cookies.setSession(response, session);

    return this.toResponse(session, fingerprint);
  }

  private async refreshCurrentSession(
    request: Request,
    response: Response,
  ): Promise<AuthResponseDto> {
    const fingerprint = this.cookies.getTokenFingerprint(request);
    const refreshToken = this.cookies.getRefreshToken(request);
    const session = await this.refreshSessionHandler.execute(
      new RefreshSessionCommand(refreshToken, fingerprint),
    );

    this.cookies.setSession(response, session);

    return this.toResponse(session, fingerprint);
  }

  private toResponse(
    session: AuthSessionDto,
    fingerprint: string,
  ): AuthResponseDto {
    return {
      accessToken: session.accessToken,
      fingerprint,
      user: session.user,
    };
  }
}
