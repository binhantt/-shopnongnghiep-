import { Inject, Injectable } from '@nestjs/common';
import { REVIEW_REPOSITORY } from '../../repositories/review-repository.port';
import type { ReviewRepositoryPort } from '../../repositories/review-repository.port';
import type { ReviewEntity } from '../../entities/review.entity';
import { ImgbbService } from '../../services/imgbb.service';
import type { CreateReviewCommand } from '../create-review.command';

@Injectable()
export class CreateReviewHandler {
  constructor(
    @Inject(REVIEW_REPOSITORY)
    private readonly repo: ReviewRepositoryPort,
    private readonly imgbb: ImgbbService,
  ) {}

  async execute(command: CreateReviewCommand): Promise<ReviewEntity> {
    let imageUrl: string | null = null;

    if (command.imageUrl) {
      imageUrl = await this.imgbb.upload(command.imageUrl);
    }

    return this.repo.createReview(command.userId, {
      productId: command.productId,
      rating: command.rating,
      comment: command.comment,
      imageUrl,
    });
  }
}
