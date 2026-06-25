import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ProductQueryDto } from '../dto/product.dto';

@Injectable()
export class ProductQueryPipe implements PipeTransform {
  transform(value: RawQuery): ProductQueryDto {
    return {
      q: this.getText(value.q),
      categoryId: this.getText(value.categoryId),
      status: this.getText(value.status),
      include: this.getInclude(value.include),
      limit: this.getNumber(value.limit, 20),
      offset: this.getNumber(value.offset, 0),
    };
  }

  private getText(value: unknown): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    return typeof value === 'string' ? value.trim().slice(0, 120) : undefined;
  }

  private getInclude(value: unknown): string[] {
    if (value === undefined) {
      return [];
    }

    return this.assertString(value).split(',').filter(Boolean);
  }

  private getNumber(value: unknown, fallback: number): number {
    if (value === undefined) {
      return fallback;
    }

    return this.assertRange(Number(value));
  }

  private assertString(value: unknown): string {
    if (typeof value !== 'string') {
      throw new BadRequestException('Include không hợp lệ');
    }

    return value;
  }

  private assertRange(value: number): number {
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      throw new BadRequestException('Phân trang không hợp lệ');
    }

    return value;
  }
}

type RawQuery = Record<string, unknown>;
