import { Inject, Injectable } from '@nestjs/common';
import { REVIEW_REPOSITORY } from '../../repositories/review-repository.port';
import type { ReviewRepositoryPort } from '../../repositories/review-repository.port';
import type { ReviewEntity } from '../../entities/review.entity';
import type { GetProductReviewsQuery } from '../get-product-reviews.query';

@Injectable()
export class GetProductReviewsHandler {
  constructor(
    @Inject(REVIEW_REPOSITORY)
    private readonly repo: ReviewRepositoryPort,
  ) {}

  execute(query: GetProductReviewsQuery): Promise<ReviewEntity[]> {
    return this.repo.searchReviews(query.input);
  }
}
