import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { UpdateUserRolesCommand } from '../update-user-roles.command';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { SafeUserEntity } from '../../entities/user.entity';

@Injectable()
export class UpdateUserRolesHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  async execute(command: UpdateUserRolesCommand): Promise<SafeUserEntity> {
    const user = await this.repo.setUserRoles(command.userId, command.roleIds);

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    return user;
  }
}
