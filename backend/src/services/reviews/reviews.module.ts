import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { CreateReviewHandler } from './commands/handlers/create-review.handler';
import { DeleteReviewHandler } from './commands/handlers/delete-review.handler';
import { ReviewsController } from './controllers/reviews.controller';
import { GetProductReviewsHandler } from './queries/handlers/get-product-reviews.handler';
import { REVIEW_REPOSITORY } from './repositories/review-repository.port';
import { ReviewRepository } from './repositories/review.repository';
import { ImgbbService } from './services/imgbb.service';

@Module({
  imports: [DatabaseModule, IdentityModule],
  controllers: [ReviewsController],
  providers: [
    CreateReviewHandler,
    DeleteReviewHandler,
    GetProductReviewsHandler,
    ImgbbService,
    { provide: REVIEW_REPOSITORY, useClass: ReviewRepository },
    ReviewRepository,
  ],
  exports: [ReviewRepository],
})
export class ReviewsModule {}
