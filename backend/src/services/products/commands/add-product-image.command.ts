export class AddProductImageCommand {
  constructor(
    readonly productId: string,
    readonly imageUrl: string,
  ) {}
}
