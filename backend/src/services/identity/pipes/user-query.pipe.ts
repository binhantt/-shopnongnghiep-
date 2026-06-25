import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { UserQueryDto } from '../dto/user-query.dto';

@Injectable()
export class UserQueryPipe implements PipeTransform {
  transform(value: RawUserQuery): UserQueryDto {
    return {
      q: this.getText(value.q),
      roleIds: this.getArray(value.roleIds),
      limit: this.getNumber(value.limit, 20),
      offset: this.getNumber(value.offset, 0),
    };
  }

  private getText(value: unknown): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (typeof value !== 'string') {
      throw new BadRequestException('Từ khóa tìm kiếm không hợp lệ');
    }

    return value.trim().slice(0, 120);
  }

  private getArray(value: unknown): string[] | undefined {
    if (value === undefined) {
      return undefined;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.getRoleId(item));
    }

    return this.getRoleId(value).split(',').filter(Boolean);
  }

  private getNumber(value: unknown, fallback: number): number {
    if (value === undefined) {
      return fallback;
    }

    return this.assertRange(Number(value));
  }

  private getRoleId(value: unknown): string {
    if (typeof value !== 'string') {
      throw new BadRequestException('RoleIds không hợp lệ');
    }

    return value;
  }

  private assertRange(value: number): number {
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      throw new BadRequestException('Tham số phân trang không hợp lệ');
    }

    return value;
  }
}

type RawUserQuery = Record<string, unknown>;
