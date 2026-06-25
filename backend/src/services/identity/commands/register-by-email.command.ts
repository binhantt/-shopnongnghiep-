import type { EmailRegisterDto } from '../dto/auth.dto';

export class RegisterByEmailCommand {
  constructor(
    readonly input: EmailRegisterDto,
    readonly fingerprint: string,
  ) {}
}
