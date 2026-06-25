import { Inject, Injectable } from '@nestjs/common';
import type { SafeUserEntity } from '../../entities/user.entity';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { GetUsersQuery } from '../get-users.query';

@Injectable()
export class GetUsersHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  execute(query: GetUsersQuery): Promise<SafeUserEntity[]> {
    return this.repo.searchUsers(query.input);
  }
}
