import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class CreateReviewPipe implements PipeTransform {
  transform(
    value: unknown,
  ): { rating: number; comment?: string | null; image?: string | null } {
    if (typeof value !== 'object' || value === null) {
      throw new BadRequestException('Body must be a JSON object');
    }

    const body = value as Record<string, unknown>;

    if (
      typeof body.rating !== 'number' ||
      !Number.isInteger(body.rating) ||
      body.rating < 1 ||
      body.rating > 5
    ) {
      throw new BadRequestException('rating must be an integer between 1 and 5');
    }

    if (
      body.comment !== undefined &&
      body.comment !== null &&
      typeof body.comment !== 'string'
    ) {
      throw new BadRequestException('comment must be a string or null');
    }

    if (
      body.image !== undefined &&
      body.image !== null &&
      typeof body.image !== 'string'
    ) {
      throw new BadRequestException('image must be a base64 string or null');
    }

    return {
      rating: body.rating,
      comment: typeof body.comment === 'string' ? body.comment.trim().slice(0, 2000) || null : null,
      image: typeof body.image === 'string' && body.image.length > 0 ? body.image : null,
    };
  }
}
