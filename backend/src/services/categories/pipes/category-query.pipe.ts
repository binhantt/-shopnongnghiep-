import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { CategoryQueryDto } from '../dto/category.dto';

@Injectable()
export class CategoryQueryPipe implements PipeTransform {
  transform(value: RawQuery): CategoryQueryDto {
    return {
      q: this.getText(value.q),
      parentId: this.getText(value.parentId),
      isActive: this.getBoolean(value.isActive),
      limit: this.getNumber(value.limit, 50),
      offset: this.getNumber(value.offset, 0),
    };
  }

  private getText(value: unknown): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    return typeof value === 'string' ? value.trim().slice(0, 160) : undefined;
  }

  private getBoolean(value: unknown): boolean | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (value === 'true') {
      return true;
    }

    if (value === 'false') {
      return false;
    }

    throw new BadRequestException('Trạng thái danh mục không hợp lệ');
  }

  private getNumber(value: unknown, fallback: number): number {
    if (value === undefined) {
      return fallback;
    }

    return this.assertRange(Number(value));
  }

  private assertRange(value: number): number {
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      throw new BadRequestException('Phân trang không hợp lệ');
    }

    return value;
  }
}

type RawQuery = Record<string, unknown>;
