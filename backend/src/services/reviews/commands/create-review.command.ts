export class CreateReviewCommand {
  constructor(
    readonly userId: string,
    readonly productId: string,
    readonly rating: number,
    readonly comment: string | null,
    readonly imageUrl: string | null,
  ) {}
}
