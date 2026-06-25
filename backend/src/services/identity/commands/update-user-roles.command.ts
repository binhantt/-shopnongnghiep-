export class UpdateUserRolesCommand {
  constructor(
    readonly userId: string,
    readonly roleIds: string[],
  ) {}
}
