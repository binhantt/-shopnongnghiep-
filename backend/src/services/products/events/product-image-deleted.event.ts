export class ProductImageDeletedEvent {
  constructor(
    readonly productId: string,
    readonly imageId: string,
  ) {}
}
