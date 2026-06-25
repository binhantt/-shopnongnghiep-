import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { REVIEW_REPOSITORY } from '../../repositories/review-repository.port';
import type { ReviewRepositoryPort } from '../../repositories/review-repository.port';
import type { DeleteReviewCommand } from '../delete-review.command';

@Injectable()
export class DeleteReviewHandler {
  constructor(
    @Inject(REVIEW_REPOSITORY)
    private readonly repo: ReviewRepositoryPort,
  ) {}

  async execute(command: DeleteReviewCommand): Promise<void> {
    const review = await this.repo.getReviewById(command.id);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    await this.repo.setDeletedReview(command.id);
  }
}
