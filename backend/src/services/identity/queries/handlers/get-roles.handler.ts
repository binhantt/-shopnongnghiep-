import { Inject, Injectable } from '@nestjs/common';
import type { GetRolesQuery } from '../get-roles.query';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { RoleEntity } from '../../entities/role.entity';

@Injectable()
export class GetRolesHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  execute(_query: GetRolesQuery): Promise<RoleEntity[]> {
    return this.repo.getRoles();
  }
}
