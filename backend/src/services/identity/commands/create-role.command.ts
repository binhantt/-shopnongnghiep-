import type { CreateRoleDto } from '../dto/role.dto';

export class CreateRoleCommand {
  constructor(readonly input: CreateRoleDto) {}
}
