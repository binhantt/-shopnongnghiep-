import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { CreateProductDto, UpdateProductDto } from '../dto/product.dto';

@Injectable()
export class CreateProductPipe implements PipeTransform {
  transform(value: ProductBody): CreateProductDto {
    this.assertRequired(value);

    return value as CreateProductDto;
  }

  private assertRequired(value: ProductBody): void {
    if (
      !value?.sku ||
      !value.slug ||
      !value.name ||
      value.price === undefined
    ) {
      throw new BadRequestException('Thông tin sản phẩm không hợp lệ');
    }
  }
}

@Injectable()
export class UpdateProductPipe implements PipeTransform {
  transform(value: ProductBody): UpdateProductDto {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Thông tin cập nhật không hợp lệ');
    }

    return value;
  }
}

type ProductBody = Partial<CreateProductDto>;
