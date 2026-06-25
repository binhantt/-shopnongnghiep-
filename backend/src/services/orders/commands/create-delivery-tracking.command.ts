import type { CreateDeliveryTrackingDto } from '../dto/order.dto';

export class CreateDeliveryTrackingCommand {
  constructor(
    readonly orderId: string,
    readonly input: CreateDeliveryTrackingDto,
  ) {}
}
