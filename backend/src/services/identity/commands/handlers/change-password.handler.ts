import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { UserEntity } from '../../entities/user.entity';
import { PasswordChangedHandler } from '../../events/handlers/password-changed.handler';
import { PasswordChangedEvent } from '../../events/password-changed.event';
import { IDENTITY_REPOSITORY } from '../../repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../repositories/identity-repository.port';
import { PasswordService } from '../../services/password.service';
import type { ChangePasswordCommand } from '../change-password.command';

@Injectable()
export class ChangePasswordHandler {
  constructor(
    @Inject(IDENTITY_REPOSITORY)
    private readonly repo: IdentityRepositoryPort,
    private readonly password: PasswordService,
    private readonly passwordChanged: PasswordChangedHandler,
  ) {}

  async execute(command: ChangePasswordCommand): Promise<void> {
    const user = await this.getAllowedUser(command.userId);

    if (!user.passwordHash) {
      throw new UnauthorizedException('Tài khoản chưa có mật khẩu email');
    }

    const ok = await this.password.isMatch(
      command.input.currentPassword,
      user.passwordHash,
    );

    if (!ok) {
      throw new UnauthorizedException('Mật khẩu hiện tại không đúng');
    }

    await this.repo.setUserPassword(
      command.userId,
      await this.password.getHash(command.input.newPassword),
    );
    this.passwordChanged.handle(new PasswordChangedEvent(command.userId));
  }

  private async getAllowedUser(userId: string): Promise<UserEntity> {
    const user = await this.repo.getUserById(userId);

    if (!user || !this.isUserAllowed(user)) {
      throw new UnauthorizedException('Tài khoản không được phép');
    }

    return user;
  }

  private isUserAllowed(user: UserEntity): boolean {
    return user.isActive && !user.bannedAt;
  }
}
