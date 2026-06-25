import type { ChangePasswordDto } from '../dto/auth.dto';

export class ChangePasswordCommand {
  constructor(
    readonly userId: string,
    readonly input: ChangePasswordDto,
  ) {}
}
