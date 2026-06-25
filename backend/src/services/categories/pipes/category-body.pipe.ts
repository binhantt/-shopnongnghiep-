import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';

@Injectable()
export class CreateCategoryPipe implements PipeTransform {
  transform(value: CategoryBody): CreateCategoryDto {
    if (!value?.slug || !value.name) {
      throw new BadRequestException('Thông tin danh mục không hợp lệ');
    }

    return value as CreateCategoryDto;
  }
}

@Injectable()
export class UpdateCategoryPipe implements PipeTransform {
  transform(value: CategoryBody): UpdateCategoryDto {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Thông tin cập nhật danh mục không hợp lệ');
    }

    return value;
  }
}

type CategoryBody = Partial<CreateCategoryDto>;
