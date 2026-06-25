import { Inject, Injectable } from '@nestjs/common';
import type { CreateRoleCommand } from '../create-role.command';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { RoleEntity } from '../../entities/role.entity';

@Injectable()
export class CreateRoleHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  execute(command: CreateRoleCommand): Promise<RoleEntity> {
    return this.repo.createRole(command.input);
  }
}
