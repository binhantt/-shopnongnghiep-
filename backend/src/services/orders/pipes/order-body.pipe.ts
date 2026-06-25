import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type {
  CreateCancelReasonDto,
  CreateDeliveryTrackingDto,
  CreateOrderDto,
  CreateReturnReasonDto,
  CreateWarehouseExportDto,
  UpdateMyOrderDto,
  UpdateOrderStatusDto,
} from '../dto/order.dto';

@Injectable()
export class CreateOrderPipe implements PipeTransform {
  transform(value: Partial<CreateOrderDto>): CreateOrderDto {
    if (
      !value?.customerName ||
      !value.customerPhone ||
      !value.shippingAddress
    ) {
      throw new BadRequestException('Thông tin đơn hàng không hợp lệ');
    }

    if (!value.items?.length) {
      throw new BadRequestException('Đơn hàng cần có sản phẩm');
    }

    return value as CreateOrderDto;
  }
}

@Injectable()
export class UpdateOrderStatusPipe implements PipeTransform {
  transform(value: Partial<UpdateOrderStatusDto>): UpdateOrderStatusDto {
    if (!value?.status) {
      throw new BadRequestException('Trạng thái đơn hàng không hợp lệ');
    }

    return value as UpdateOrderStatusDto;
  }
}

@Injectable()
export class UpdateMyOrderPipe implements PipeTransform {
  transform(value: Partial<UpdateMyOrderDto>): UpdateMyOrderDto {
    const items = Array.isArray(value?.items) ? value.items : [];

    return {
      shippingAddress: String(value?.shippingAddress ?? '').trim(),
      items: items
        .filter((item) => item?.id)
        .map((item) => ({
          id: String(item.id),
          quantity: Math.max(0, Math.trunc(Number(item.quantity ?? 0))),
        })),
    };
  }
}

@Injectable()
export class DeliveryTrackingPipe implements PipeTransform {
  transform(
    value: Partial<CreateDeliveryTrackingDto>,
  ): CreateDeliveryTrackingDto {
    if (!value?.deliveryStatus) {
      throw new BadRequestException('Trạng thái giao hàng không hợp lệ');
    }

    return value as CreateDeliveryTrackingDto;
  }
}

@Injectable()
export class ReturnReasonPipe implements PipeTransform {
  transform(value: Partial<CreateReturnReasonDto>): CreateReturnReasonDto {
    if (!value?.reason) {
      throw new BadRequestException('Lý do trả hàng không hợp lệ');
    }

    return value as CreateReturnReasonDto;
  }
}

@Injectable()
export class CancelReasonPipe implements PipeTransform {
  transform(value: Partial<CreateCancelReasonDto>): CreateCancelReasonDto {
    if (!value?.reason) {
      throw new BadRequestException('Lý do hủy đơn không hợp lệ');
    }

    return value as CreateCancelReasonDto;
  }
}

@Injectable()
export class WarehouseExportPipe implements PipeTransform {
  transform(
    value: Partial<CreateWarehouseExportDto>,
  ): CreateWarehouseExportDto {
    if (!value?.productId || !value.quantity || !value.exportReason) {
      throw new BadRequestException('Thông tin xuất kho không hợp lệ');
    }

    return value as CreateWarehouseExportDto;
  }
}
