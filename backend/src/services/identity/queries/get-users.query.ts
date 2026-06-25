import type { UserQueryDto } from '../dto/user-query.dto';

export class GetUsersQuery {
  constructor(readonly input: UserQueryDto) {}
}
