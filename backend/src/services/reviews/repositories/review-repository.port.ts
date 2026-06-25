import type { CreateReviewDto, ReviewQueryDto } from '../dto/review.dto';
import type { ReviewEntity } from '../entities/review.entity';

export const REVIEW_REPOSITORY = Symbol('REVIEW_REPOSITORY');

export interface ReviewRepositoryPort {
  searchReviews(input: ReviewQueryDto): Promise<ReviewEntity[]>;
  getReviewById(id: string): Promise<ReviewEntity | null>;
  getUserReviewForProduct(
    userId: string,
    productId: string,
  ): Promise<ReviewEntity | null>;
  createReview(
    userId: string,
    input: CreateReviewDto,
  ): Promise<ReviewEntity>;
  setDeletedReview(id: string): Promise<void>;
  getAverageRating(
    productId: string,
  ): Promise<{ average: number; count: number }>;
}
