import { Injectable, UnauthorizedException } from '@nestjs/common';
import { getEnv } from '../../../shared/env';

interface GoogleTokenInfo {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
  aud?: string;
}

@Injectable()
export class GoogleAuthService {
  async getProfile(idToken: string): Promise<GoogleTokenInfo> {
    const response = await fetch(this.getTokenInfoUrl(idToken));
    const profile = (await response.json()) as GoogleTokenInfo;

    if (!response.ok || !this.isValidAudience(profile)) {
      throw new UnauthorizedException('Google token không hợp lệ');
    }

    return profile;
  }

  private getTokenInfoUrl(idToken: string): string {
    const token = encodeURIComponent(idToken);

    return `https://oauth2.googleapis.com/tokeninfo?id_token=${token}`;
  }

  private isValidAudience(profile: GoogleTokenInfo): boolean {
    const clientId = getEnv('GOOGLE_CLIENT_ID');

    return !clientId || profile.aud === clientId;
  }
}
