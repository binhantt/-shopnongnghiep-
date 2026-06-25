import type { ReviewQueryDto } from '../dto/review.dto';

export class GetProductReviewsQuery {
  constructor(readonly input: ReviewQueryDto) {}
}
