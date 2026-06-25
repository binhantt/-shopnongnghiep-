import type {
  CreateCancelReasonDto,
  CreateDeliveryTrackingDto,
  CreateOrderDto,
  CreateReturnReasonDto,
  CreateWarehouseExportDto,
  OrderQueryDto,
  UpdateMyOrderDto,
  UpdateOrderStatusDto,
} from '../dto/order.dto';
import type { OrderEntity } from '../entities/order.entity';

export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');

export interface OrderRepositoryPort {
  searchOrders(input: OrderQueryDto): Promise<OrderEntity[]>;
  getOrderById(id: string, include: string[]): Promise<OrderEntity | null>;
  getOrderByCode(orderCode: string, include: string[]): Promise<OrderEntity | null>;
  markPaidByOrderCode(
    orderCode: string,
    amount: number,
    reason?: string,
  ): Promise<OrderEntity | null>;
  createOrder(input: CreateOrderDto): Promise<OrderEntity>;
  updateMyOrder(id: string, input: UpdateMyOrderDto): Promise<OrderEntity>;
  updateStatus(id: string, input: UpdateOrderStatusDto): Promise<OrderEntity>;
  createDeliveryTracking(
    id: string,
    input: CreateDeliveryTrackingDto,
  ): Promise<void>;
  createReturnReason(id: string, input: CreateReturnReasonDto): Promise<void>;
  createCancelReason(id: string, input: CreateCancelReasonDto): Promise<void>;
  createWarehouseExport(
    id: string,
    input: CreateWarehouseExportDto,
  ): Promise<void>;
}
