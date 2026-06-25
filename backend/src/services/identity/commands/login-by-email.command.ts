import type { EmailLoginDto } from '../dto/auth.dto';

export class LoginByEmailCommand {
  constructor(
    readonly input: EmailLoginDto,
    readonly fingerprint: string,
  ) {}
}
