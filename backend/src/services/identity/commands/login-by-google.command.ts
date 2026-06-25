import type { GoogleLoginDto } from '../dto/auth.dto';

export class LoginByGoogleCommand {
  constructor(
    readonly input: GoogleLoginDto,
    readonly fingerprint: string,
  ) {}
}
