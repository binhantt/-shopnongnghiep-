import type { UpdateUserProfileDto } from '../dto/user-profile.dto';

export class UpdateUserProfileCommand {
  constructor(
    readonly userId: string,
    readonly input: UpdateUserProfileDto,
  ) {}
}
