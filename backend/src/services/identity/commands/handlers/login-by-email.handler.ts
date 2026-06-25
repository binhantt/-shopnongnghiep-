import { Injectable } from '@nestjs/common';
import type { AuthSessionDto } from '../../dto/auth.dto';
import { IdentityService } from '../../services/identity.service';
import type { LoginByEmailCommand } from '../login-by-email.command';

@Injectable()
export class LoginByEmailHandler {
  constructor(private readonly identity: IdentityService) {}

  execute(command: LoginByEmailCommand): Promise<AuthSessionDto> {
    return this.identity.loginByEmail(command.input, command.fingerprint);
  }
}
