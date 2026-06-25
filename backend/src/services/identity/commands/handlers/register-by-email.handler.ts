import { Injectable } from '@nestjs/common';
import type { AuthSessionDto } from '../../dto/auth.dto';
import { IdentityService } from '../../services/identity.service';
import type { RegisterByEmailCommand } from '../register-by-email.command';

@Injectable()
export class RegisterByEmailHandler {
  constructor(private readonly identity: IdentityService) {}

  execute(command: RegisterByEmailCommand): Promise<AuthSessionDto> {
    return this.identity.registerByEmail(command.input, command.fingerprint);
  }
}
