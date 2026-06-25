import type { SafeUserEntity } from '../entities/user.entity';

export class UserUpdatedEvent {
  constructor(readonly user: SafeUserEntity) {}
}
