import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import { AuthCookieService } from '../../identity/services/auth-cookie.service';
import { CreateReviewHandler } from '../commands/handlers/create-review.handler';
import { DeleteReviewHandler } from '../commands/handlers/delete-review.handler';
import { CreateReviewCommand } from '../commands/create-review.command';
import { DeleteReviewCommand } from '../commands/delete-review.command';
import { GetProductReviewsHandler } from '../queries/handlers/get-product-reviews.handler';
import { GetProductReviewsQuery } from '../queries/get-product-reviews.query';
import { CreateReviewPipe } from '../pipes/review-body.pipe';
import type { ReviewEntity } from '../entities/review.entity';
import { ReviewRepository } from '../repositories/review.repository';

@Controller('products/:productId/reviews')
export class ReviewsController {
  constructor(
    private readonly createReviewHandler: CreateReviewHandler,
    private readonly deleteReviewHandler: DeleteReviewHandler,
    private readonly getProductReviewsHandler: GetProductReviewsHandler,
    private readonly reviewRepo: ReviewRepository,
    private readonly cookies: AuthCookieService,
  ) {}

  @Get()
  async getReviews(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<ReviewEntity[]> {
    return this.getProductReviewsHandler.execute(
      new GetProductReviewsQuery({
        productId,
        limit: limit ? Number(limit) : undefined,
        offset: offset ? Number(offset) : undefined,
      }),
    );
  }

  @Get('stats')
  async getStats(
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<{ average: number; count: number }> {
    return this.reviewRepo.getAverageRating(productId);
  }

  @Post()
  @UseGuards(AbacGuard)
  @Abac('create', 'product_reviews')
  async createReview(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body(CreateReviewPipe)
    body: { rating: number; comment?: string | null; image?: string | null },
    @Req() request: Request,
  ): Promise<ReviewEntity> {
    const userId = this.cookies.getUserId(request);

    return this.createReviewHandler.execute(
      new CreateReviewCommand(
        userId,
        productId,
        body.rating,
        body.comment ?? null,
        body.image ?? null,
      ),
    );
  }

  @Delete(':id')
  @UseGuards(AbacGuard)
  @Abac('delete', 'product_reviews')
  async deleteReview(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.deleteReviewHandler.execute(new DeleteReviewCommand(id));

    return { ok: true };
  }
}
