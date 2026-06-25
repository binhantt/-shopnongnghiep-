import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { SafeUserEntity } from '../../entities/user.entity';
import { UserUpdatedHandler } from '../../events/handlers/user-updated.handler';
import { UserUpdatedEvent } from '../../events/user-updated.event';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { UpdateUserStatusCommand } from '../update-user-status.command';

@Injectable()
export class UpdateUserStatusHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
    private readonly userUpdated: UserUpdatedHandler,
  ) {}

  async execute(command: UpdateUserStatusCommand): Promise<SafeUserEntity> {
    const user = await this.repo.updateUserStatus(
      command.userId,
      command.isActive,
    );

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    this.userUpdated.handle(new UserUpdatedEvent(user));

    return user;
  }
}
