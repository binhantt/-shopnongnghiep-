import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { CreateHeroDto } from '../dto/hero.dto';

@Injectable()
export class CreateHeroPipe implements PipeTransform {
  transform(value: Partial<CreateHeroDto>): CreateHeroDto {
    if (!value?.eyebrow || !value.title || !value.description) {
      throw new BadRequestException('Thông tin hero không hợp lệ');
    }

    if (!Array.isArray(value.actions) || value.actions.length === 0) {
      throw new BadRequestException('Hero cần có nút hành động');
    }

    value.actions.forEach((action) => {
      if (
        !action.label ||
        !action.href ||
        !['primary', 'secondary'].includes(action.variant)
      ) {
        throw new BadRequestException('Nút hero không hợp lệ');
      }
    });

    return value as CreateHeroDto;
  }
}
