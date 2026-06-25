import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import { AuthCookieService } from '../../identity/services/auth-cookie.service';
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
import {
  CancelReasonPipe,
  CreateOrderPipe,
  DeliveryTrackingPipe,
  ReturnReasonPipe,
  UpdateMyOrderPipe,
  UpdateOrderStatusPipe,
  WarehouseExportPipe,
} from '../pipes/order-body.pipe';
import { OrderQueryPipe } from '../pipes/order-query.pipe';
import { CreateCancelReasonCommand } from '../commands/create-cancel-reason.command';
import { CreateDeliveryTrackingCommand } from '../commands/create-delivery-tracking.command';
import { CreateOrderCommand } from '../commands/create-order.command';
import { CreateReturnReasonCommand } from '../commands/create-return-reason.command';
import { CreateWarehouseExportCommand } from '../commands/create-warehouse-export.command';
import { CreateCancelReasonHandler } from '../commands/handlers/create-cancel-reason.handler';
import { CreateDeliveryTrackingHandler } from '../commands/handlers/create-delivery-tracking.handler';
import { CreateOrderHandler } from '../commands/handlers/create-order.handler';
import { CreateReturnReasonHandler } from '../commands/handlers/create-return-reason.handler';
import { CreateWarehouseExportHandler } from '../commands/handlers/create-warehouse-export.handler';
import { UpdateMyOrderHandler } from '../commands/handlers/update-my-order.handler';
import { UpdateOrderStatusHandler } from '../commands/handlers/update-order-status.handler';
import { UpdateMyOrderCommand } from '../commands/update-my-order.command';
import { UpdateOrderStatusCommand } from '../commands/update-order-status.command';
import type { OrderEntity } from '../entities/order.entity';
import { GetOrderHandler } from '../queries/handlers/get-order.handler';
import { GetOrdersHandler } from '../queries/handlers/get-orders.handler';
import { GetOrderQuery } from '../queries/get-order.query';
import { GetOrdersQuery } from '../queries/get-orders.query';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly createCancelReasonHandler: CreateCancelReasonHandler,
    private readonly createDeliveryTrackingHandler: CreateDeliveryTrackingHandler,
    private readonly createOrderHandler: CreateOrderHandler,
    private readonly createReturnReasonHandler: CreateReturnReasonHandler,
    private readonly createWarehouseExportHandler: CreateWarehouseExportHandler,
    private readonly cookies: AuthCookieService,
    private readonly getOrderHandler: GetOrderHandler,
    private readonly getOrdersHandler: GetOrdersHandler,
    private readonly updateMyOrderHandler: UpdateMyOrderHandler,
    private readonly updateOrderStatusHandler: UpdateOrderStatusHandler,
  ) {}

  @Get()
  @UseGuards(AbacGuard)
  @Abac('search', 'orders')
  searchOrders(
    @Query(OrderQueryPipe) query: OrderQueryDto,
  ): Promise<OrderEntity[]> {
    return this.getOrdersHandler.execute(new GetOrdersQuery(query));
  }

  @Get('me')
  @UseGuards(AbacGuard)
  @Abac('read', 'orders')
  searchMyOrders(
    @Req() request: Request,
    @Query(OrderQueryPipe) query: OrderQueryDto,
  ): Promise<OrderEntity[]> {
    return this.getOrdersHandler.execute(
      new GetOrdersQuery({
        ...query,
        userId: this.cookies.getUserId(request),
      }),
    );
  }

  @Get(':id')
  @UseGuards(AbacGuard)
  @Abac('read', 'orders')
  getOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Query(OrderQueryPipe) query: OrderQueryDto,
  ): Promise<OrderEntity> {
    return this.getOrderHandler.execute(
      new GetOrderQuery(id, query.include ?? []),
    );
  }

  @Post('me/:id/cancel')
  @UseGuards(AbacGuard)
  @Abac('read', 'orders')
  async cancelMyOrder(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(CancelReasonPipe) body: CreateCancelReasonDto,
  ): Promise<OrderEntity> {
    const order = await this.getOwnedOrder(id, this.cookies.getUserId(request));

    if (!this.canCancel(order)) {
      throw new BadRequestException('Đơn hàng này không thể hủy');
    }

    await this.createCancelReasonHandler.execute(
      new CreateCancelReasonCommand(id, { ...body, source: 'customer' }),
    );

    return this.updateOrderStatusHandler.execute(
      new UpdateOrderStatusCommand(id, {
        reason: body.reason,
        status: 'cancelled',
      }),
    );
  }

  @Post('me/:id/return')
  @UseGuards(AbacGuard)
  @Abac('read', 'orders')
  async returnMyOrder(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ReturnReasonPipe) body: CreateReturnReasonDto,
  ): Promise<OrderEntity> {
    const order = await this.getOwnedOrder(id, this.cookies.getUserId(request));

    if (!this.canReturn(order)) {
      throw new BadRequestException(
        'Đơn hàng chỉ được trả trong 30 ngày sau khi giao thành công',
      );
    }

    await this.createReturnReasonHandler.execute(
      new CreateReturnReasonCommand(id, body),
    );

    return this.updateOrderStatusHandler.execute(
      new UpdateOrderStatusCommand(id, {
        reason: body.reason,
        status: 'returned',
      }),
    );
  }

  @Patch('me/:id')
  @UseGuards(AbacGuard)
  @Abac('read', 'orders')
  async updateMyOrder(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(UpdateMyOrderPipe) body: UpdateMyOrderDto,
  ): Promise<OrderEntity> {
    const order = await this.getOwnedOrder(
      id,
      this.cookies.getUserId(request),
      ['items'],
    );

    if (!this.canCustomerEdit(order)) {
      throw new BadRequestException(
        'Đơn hàng chỉ được sửa 1 lần trước khi giao hàng',
      );
    }

    const itemIds = new Set((order.items ?? []).map((item) => item.id));

    if (!body.items.length || body.items.some((item) => !itemIds.has(item.id))) {
      throw new BadRequestException('Sản phẩm trong đơn hàng không hợp lệ');
    }

    return this.updateMyOrderHandler.execute(
      new UpdateMyOrderCommand(id, body),
    );
  }

  @Post()
  createOrder(
    @Body(CreateOrderPipe) body: CreateOrderDto,
  ): Promise<OrderEntity> {
    return this.createOrderHandler.execute(new CreateOrderCommand(body));
  }

  @Patch(':id/status')
  @UseGuards(AbacGuard)
  @Abac('update', 'orders')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(UpdateOrderStatusPipe) body: UpdateOrderStatusDto,
  ): Promise<OrderEntity> {
    return this.updateOrderStatusHandler.execute(
      new UpdateOrderStatusCommand(id, body),
    );
  }

  @Post(':id/delivery-trackings')
  @UseGuards(AbacGuard)
  @Abac('update', 'orders')
  async createDeliveryTracking(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(DeliveryTrackingPipe) body: CreateDeliveryTrackingDto,
  ): Promise<{ ok: true }> {
    await this.createDeliveryTrackingHandler.execute(
      new CreateDeliveryTrackingCommand(id, body),
    );

    return { ok: true };
  }

  @Post(':id/return-reasons')
  @UseGuards(AbacGuard)
  @Abac('update', 'orders')
  async createReturnReason(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ReturnReasonPipe) body: CreateReturnReasonDto,
  ): Promise<{ ok: true }> {
    await this.createReturnReasonHandler.execute(
      new CreateReturnReasonCommand(id, body),
    );

    return { ok: true };
  }

  @Post(':id/cancel-reasons')
  @UseGuards(AbacGuard)
  @Abac('update', 'orders')
  async createCancelReason(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(CancelReasonPipe) body: CreateCancelReasonDto,
  ): Promise<{ ok: true }> {
    await this.createCancelReasonHandler.execute(
      new CreateCancelReasonCommand(id, body),
    );

    return { ok: true };
  }

  @Post(':id/warehouse-exports')
  @UseGuards(AbacGuard)
  @Abac('update', 'orders')
  async createWarehouseExport(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(WarehouseExportPipe) body: CreateWarehouseExportDto,
  ): Promise<{ ok: true }> {
    await this.createWarehouseExportHandler.execute(
      new CreateWarehouseExportCommand(id, body),
    );

    return { ok: true };
  }

  private async getOwnedOrder(
    id: string,
    userId: string,
    include: string[] = [],
  ): Promise<OrderEntity> {
    const order = await this.getOrderHandler.execute(new GetOrderQuery(id, include));

    if (order.userId !== userId) {
      throw new ForbiddenException('Không có quyền thao tác đơn hàng này');
    }

    return order;
  }

  private canCancel(order: OrderEntity): boolean {
    if (['pending', 'confirmed', 'new', 'Cho xu ly'].includes(order.status)) {
      return true;
    }

    return order.paymentMethod === 'wallet' && order.status === 'success';
  }

  private canCustomerEdit(order: OrderEntity): boolean {
    if (order.customerEditCount > 0) {
      return false;
    }

    return ['pending', 'confirmed', 'new', 'Cho xu ly'].includes(order.status);
  }

  private canReturn(order: OrderEntity): boolean {
    if (!['success', 'Hoàn thành'].includes(order.status)) {
      return false;
    }

    if (!order.orderSuccessAt) {
      return false;
    }

    const successAt = new Date(order.orderSuccessAt).getTime();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;

    return Date.now() - successAt <= thirtyDays;
  }
}
