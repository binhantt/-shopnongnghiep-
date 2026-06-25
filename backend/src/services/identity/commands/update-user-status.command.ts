export class UpdateUserStatusCommand {
  constructor(
    public readonly userId: string,
    public readonly isActive: boolean,
  ) {}
}
