import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { CreateTopupDto } from '../dto/pay.dto';

@Injectable()
export class CreateTopupPipe implements PipeTransform {
  transform(value: Partial<CreateTopupDto>): CreateTopupDto {
    const amount = Number(value?.amount ?? 0);

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new BadRequestException('Số tiền nạp không hợp lệ');
    }

    return {
      amount,
      description: value.description,
      provider: value.provider,
    };
  }
}
