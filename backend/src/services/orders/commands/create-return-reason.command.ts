import type { CreateReturnReasonDto } from '../dto/order.dto';

export class CreateReturnReasonCommand {
  constructor(
    readonly orderId: string,
    readonly input: CreateReturnReasonDto,
  ) {}
}
