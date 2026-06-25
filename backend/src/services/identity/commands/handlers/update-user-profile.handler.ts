import { Inject, Injectable } from '@nestjs/common';
import type { SafeUserEntity } from '../../entities/user.entity';
import { UserUpdatedHandler } from '../../events/handlers/user-updated.handler';
import { UserUpdatedEvent } from '../../events/user-updated.event';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { UpdateUserProfileCommand } from '../update-user-profile.command';

@Injectable()
export class UpdateUserProfileHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
    private readonly userUpdated: UserUpdatedHandler,
  ) {}

  async execute(command: UpdateUserProfileCommand): Promise<SafeUserEntity> {
    const user = await this.repo.updateUserProfile(
      command.userId,
      command.input,
    );

    this.userUpdated.handle(new UserUpdatedEvent(user));

    return user;
  }
}
