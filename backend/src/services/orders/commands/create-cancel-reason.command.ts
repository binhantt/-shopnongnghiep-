import type { CreateCancelReasonDto } from '../dto/order.dto';

export class CreateCancelReasonCommand {
  constructor(
    readonly orderId: string,
    readonly input: CreateCancelReasonDto,
  ) {}
}
