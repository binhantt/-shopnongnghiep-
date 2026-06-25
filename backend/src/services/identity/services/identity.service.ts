import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type {
  AuthSessionDto,
  EmailLoginDto,
  EmailRegisterDto,
  GoogleLoginDto,
} from '../dto/auth.dto';
import { IDENTITY_REPOSITORY } from '../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../repositories/identity-repository.port';
import type { UserEntity } from '../entities/user.entity';
import { GoogleAuthService } from './google-auth.service';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';

@Injectable()
export class IdentityService {
  constructor(
    @Inject(IDENTITY_REPOSITORY) private readonly repo: IdentityRepositoryPort,
    private readonly googleAuth: GoogleAuthService,
    private readonly password: PasswordService,
    private readonly token: TokenService,
  ) {}

  async registerByEmail(
    input: EmailRegisterDto,
    fingerprint: string,
  ): Promise<AuthSessionDto> {
    await this.assertEmailFree(input.email);
    const hash = await this.password.getHash(input.password);
    const user = await this.repo.createEmailUser(input, hash);

    return this.getSession(user, fingerprint);
  }

  async loginByEmail(
    input: EmailLoginDto,
    fingerprint: string,
  ): Promise<AuthSessionDto> {
    const user = await this.getEmailUser(input.email);
    const ok = await this.password.isMatch(
      input.password,
      user.passwordHash ?? '',
    );

    if (!ok) {
      throw new UnauthorizedException('Sai email hoặc mật khẩu');
    }

    return this.getSession(user, fingerprint);
  }

  async loginByGoogle(
    input: GoogleLoginDto,
    fingerprint: string,
  ): Promise<AuthSessionDto> {
    const profile = await this.googleAuth.getProfile(input.idToken);
    const user = await this.getOrCreateGoogleUser(profile);

    return this.getSession(user, fingerprint);
  }

  async refreshSession(
    refreshToken: string,
    fingerprint: string,
  ): Promise<AuthSessionDto> {
    const record = await this.getRefreshRecord(refreshToken, fingerprint);
    const user = await this.getAllowedUser(record.userId);

    await this.repo.setRevokedRefreshToken(record.id);

    return this.getSession(user, fingerprint);
  }

  async logout(refreshToken: string): Promise<void> {
    const hash = this.token.getTokenHash(refreshToken);
    const record = await this.repo.getRefreshToken(hash);

    if (record) {
      await this.repo.setRevokedRefreshToken(record.id);
    }
  }

  private async assertEmailFree(email: string): Promise<void> {
    const user = await this.repo.getUserByEmail(email);

    if (user) {
      throw new ConflictException('Email đã tồn tại');
    }
  }

  private async getEmailUser(email: string): Promise<UserEntity> {
    const user = await this.repo.getUserByEmail(email);

    if (!user?.passwordHash || !this.isUserAllowed(user)) {
      throw new UnauthorizedException('Sai email hoặc mật khẩu');
    }

    return user;
  }

  private async getOrCreateGoogleUser(
    profile: GoogleProfile,
  ): Promise<UserEntity> {
    const googleUser = await this.repo.getUserByGoogleId(profile.sub);

    return googleUser ?? this.getGoogleUserByEmail(profile);
  }

  private async getGoogleUserByEmail(
    profile: GoogleProfile,
  ): Promise<UserEntity> {
    const user = await this.repo.getUserByEmail(profile.email);

    if (user) {
      await this.repo.setUserGoogleProvider(user.id, profile.sub);
      return { ...user, provider: 'google', providerUserId: profile.sub };
    }

    const defaultPasswordHash = await this.password.getHash('user@123');

    return this.repo.createGoogleUser({
      email: profile.email,
      fullName: profile.name ?? profile.email,
      googleId: profile.sub,
      passwordHash: defaultPasswordHash,
      attributes: { picture: profile.picture },
    });
  }

  private toGoogleInput(profile: GoogleProfile) {
    return {
      email: profile.email,
      fullName: profile.name ?? profile.email,
      googleId: profile.sub,
      attributes: { picture: profile.picture },
    };
  }

  private async getAllowedUser(userId: string): Promise<UserEntity> {
    const user = await this.repo.getUserById(userId);

    if (!user || !this.isUserAllowed(user)) {
      throw new UnauthorizedException('Tài khoản không được phép');
    }

    return user;
  }

  private async getRefreshRecord(refreshToken: string, fingerprint: string) {
    const hash = this.token.getTokenHash(refreshToken);
    const record = await this.repo.getRefreshToken(hash);

    if (!record || !this.isRefreshAllowed(record, fingerprint)) {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    return record;
  }

  private isRefreshAllowed(
    record: RefreshRecord,
    fingerprint: string,
  ): boolean {
    const isExpired = record.expiresAt.getTime() < Date.now();
    const fingerprintOk =
      record.fingerprintHash === this.token.getTokenHash(fingerprint);

    return fingerprintOk && !isExpired && !record.revokedAt && !record.bannedAt;
  }

  private isUserAllowed(user: UserEntity): boolean {
    return user.isActive && !user.bannedAt;
  }

  private async getSession(
    user: UserEntity,
    fingerprint: string,
  ): Promise<AuthSessionDto> {
    const roleCodes = await this.repo.getRoleCodes(user.id);
    const accessToken = this.token.getAccessToken(
      { sub: user.id, roleCodes },
      fingerprint,
    );
    const refreshToken = await this.createRefreshToken(user.id, fingerprint);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roleCodes,
      },
    };
  }

  private async createRefreshToken(
    userId: string,
    fingerprint: string,
  ): Promise<string> {
    const refreshToken = this.token.getRefreshToken();
    const tokenHash = this.token.getTokenHash(refreshToken);
    const fingerprintHash = this.token.getTokenHash(fingerprint);
    const expiresAt = this.token.getRefreshExpiresAt();

    await this.repo.createRefreshToken({
      userId,
      tokenHash,
      fingerprintHash,
      expiresAt,
    });

    return refreshToken;
  }
}

interface GoogleProfile {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

interface RefreshRecord {
  expiresAt: Date;
  fingerprintHash: string;
  revokedAt: Date | null;
  bannedAt: Date | null;
}
