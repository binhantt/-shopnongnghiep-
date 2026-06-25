import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { SafeUserEntity } from '../../entities/user.entity';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import type { GetUserProfileQuery } from '../get-user-profile.query';

@Injectable()
export class GetUserProfileHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
  ) {}

  async execute(query: GetUserProfileQuery): Promise<SafeUserEntity> {
    const user = await this.repo.getSafeUserById(query.userId);

    if (!user) {
      throw new NotFoundException('Không tìm thấy tài khoản');
    }

    return user;
  }
}
