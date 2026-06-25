import { Injectable } from '@nestjs/common';
import type { AuthSessionDto } from '../../dto/auth.dto';
import { IdentityService } from '../../services/identity.service';
import type { LoginByGoogleCommand } from '../login-by-google.command';

@Injectable()
export class LoginByGoogleHandler {
  constructor(private readonly identity: IdentityService) {}

  execute(command: LoginByGoogleCommand): Promise<AuthSessionDto> {
    return this.identity.loginByGoogle(command.input, command.fingerprint);
  }
}
