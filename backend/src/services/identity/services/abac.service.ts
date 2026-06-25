import { Inject, Injectable } from '@nestjs/common';
import { IDENTITY_REPOSITORY } from '../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../repositories/identity-repository.port';
import { AbacPolicy, AbacRequest, AbacSubject } from '../types/abac.types';

@Injectable()
export class AbacService {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  async isAllowed(
    subject: AbacSubject,
    request: AbacRequest,
  ): Promise<boolean> {
    const policies = await this.repo.getPolicies(subject.roleCodes);
    const matches = policies.filter((policy) => this.isMatch(policy, request));
    const denied = matches.some((policy) => policy.effect === 'deny');

    return denied
      ? false
      : matches.some((policy) => this.isConditionOk(policy, subject));
  }

  private isMatch(policy: AbacPolicy, request: AbacRequest): boolean {
    const isAction = policy.action === '*' || policy.action === request.action;

    return isAction && policy.resource === request.resource;
  }

  private isConditionOk(policy: AbacPolicy, subject: AbacSubject): boolean {
    const role = policy.condition.role as string | undefined;
    const tenant = policy.condition.tenantId as string | undefined;

    return this.isRoleOk(role, subject) && this.isTenantOk(tenant, subject);
  }

  private isRoleOk(role: string | undefined, subject: AbacSubject): boolean {
    return !role || subject.roleCodes.includes(role);
  }

  private isTenantOk(
    tenant: string | undefined,
    subject: AbacSubject,
  ): boolean {
    return !tenant || subject.attributes.tenantId === tenant;
  }
}
