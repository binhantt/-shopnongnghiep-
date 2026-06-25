import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type {
  AddCartItemDto,
  CheckoutCartDto,
  UpdateCartItemDto,
} from '../dto/cart.dto';

@Injectable()
export class AddCartItemPipe implements PipeTransform {
  transform(value: Partial<AddCartItemDto>): AddCartItemDto {
    if (!value?.productId) {
      throw new BadRequestException('Thiếu sản phẩm');
    }

    return {
      productId: value.productId,
      quantity: Number(value.quantity ?? 1),
    };
  }
}

@Injectable()
export class UpdateCartItemPipe implements PipeTransform {
  transform(value: Partial<UpdateCartItemDto>): UpdateCartItemDto {
    const quantity = Number(value?.quantity ?? 0);

    if (!Number.isFinite(quantity) || quantity < 1) {
      throw new BadRequestException('Số lượng không hợp lệ');
    }

    return { quantity: Math.trunc(quantity) };
  }
}

@Injectable()
export class CheckoutCartPipe implements PipeTransform {
  transform(value: Partial<CheckoutCartDto>): CheckoutCartDto {
    const paymentMethod = value?.paymentMethod ?? 'bank_transfer';

    if (!['bank_transfer', 'wallet', 'cod'].includes(paymentMethod)) {
      throw new BadRequestException('Phương thức thanh toán không hợp lệ');
    }

    return {
      customerEmail: value?.customerEmail?.trim() || undefined,
      customerName: value?.customerName?.trim() ?? '',
      customerPhone: value?.customerPhone?.trim() ?? '',
      paymentMethod,
      shippingAddress: value?.shippingAddress?.trim() ?? '',
    };
  }
}
