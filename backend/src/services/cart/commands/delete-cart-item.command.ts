export class DeleteCartItemCommand {
  constructor(
    readonly userId: string,
    readonly itemId: string,
  ) {}
}
