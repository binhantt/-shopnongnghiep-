import { Injectable } from '@nestjs/common';
import { IdentityService } from '../../services/identity.service';
import type { LogoutCommand } from '../logout.command';

@Injectable()
export class LogoutHandler {
  constructor(private readonly identity: IdentityService) {}

  execute(command: LogoutCommand): Promise<void> {
    return this.identity.logout(command.refreshToken);
  }
}
