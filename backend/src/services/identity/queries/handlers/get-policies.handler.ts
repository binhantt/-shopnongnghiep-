import { Inject, Injectable } from '@nestjs/common';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { AbacPolicy } from '../../types/abac.types';

@Injectable()
export class GetPoliciesHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  async execute(): Promise<AbacPolicy[]> {
    return this.repo.getPoliciesList();
  }
}
