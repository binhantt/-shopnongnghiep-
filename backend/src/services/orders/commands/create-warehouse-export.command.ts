import type { CreateWarehouseExportDto } from '../dto/order.dto';

export class CreateWarehouseExportCommand {
  constructor(
    readonly orderId: string,
    readonly input: CreateWarehouseExportDto,
  ) {}
}
