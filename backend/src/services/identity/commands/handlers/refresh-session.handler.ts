import { Injectable } from '@nestjs/common';
import type { AuthSessionDto } from '../../dto/auth.dto';
import { IdentityService } from '../../services/identity.service';
import type { RefreshSessionCommand } from '../refresh-session.command';

@Injectable()
export class RefreshSessionHandler {
  constructor(private readonly identity: IdentityService) {}

  execute(command: RefreshSessionCommand): Promise<AuthSessionDto> {
    return this.identity.refreshSession(
      command.refreshToken,
      command.fingerprint,
    );
  }
}
