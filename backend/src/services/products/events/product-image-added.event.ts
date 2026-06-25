export class ProductImageAddedEvent {
  constructor(
    readonly productId: string,
    readonly imageUrl: string,
  ) {}
}
