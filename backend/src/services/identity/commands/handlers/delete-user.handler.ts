import { Inject, Injectable } from '@nestjs/common';
import { UserDeletedHandler } from '../../events/handlers/user-deleted.handler';
import { UserDeletedEvent } from '../../events/user-deleted.event';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { DeleteUserCommand } from '../delete-user.command';

@Injectable()
export class DeleteUserHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
    private readonly userDeleted: UserDeletedHandler,
  ) {}

  async execute(command: DeleteUserCommand): Promise<void> {
    await this.repo.setDeletedUser(command.userId);
    this.userDeleted.handle(new UserDeletedEvent(command.userId));
  }
}
