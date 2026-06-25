import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Pool, PoolClient } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type {
  CreateCancelReasonDto,
  CreateDeliveryTrackingDto,
  CreateOrderDto,
  CreateOrderItemDto,
  CreateReturnReasonDto,
  CreateWarehouseExportDto,
  OrderQueryDto,
  UpdateMyOrderDto,
  UpdateOrderStatusDto,
} from '../dto/order.dto';
import type {
  OrderCancelReasonEntity,
  OrderEntity,
  OrderItemEntity,
} from '../entities/order.entity';
import type { OrderRepositoryPort } from './order-repository.port';

@Injectable()
export class OrderRepository implements OrderRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async searchOrders(input: OrderQueryDto): Promise<OrderEntity[]> {
    const query = this.getSearchQuery(input);
    const { rows } = await this.db.query<OrderRow>(query.sql, query.values);
    const orders = rows.map((row) => this.toOrder(row));

    return this.includeOrders(orders, input.include ?? []);
  }

  async getOrderById(
    id: string,
    include: string[],
  ): Promise<OrderEntity | null> {
    const sql = `select ${this.getColumns()} from orders where id = $1 and deleted_at is null`;
    const { rows } = await this.db.query<OrderRow>(sql, [id]);

    return rows[0]
      ? (await this.includeOrders([this.toOrder(rows[0])], include))[0]
      : null;
  }

  async getOrderByCode(
    orderCode: string,
    include: string[],
  ): Promise<OrderEntity | null> {
    const sql = `select ${this.getColumns()} from orders
      where lower(order_code) = lower($1) and deleted_at is null`;
    const { rows } = await this.db.query<OrderRow>(sql, [orderCode]);

    return rows[0]
      ? (await this.includeOrders([this.toOrder(rows[0])], include))[0]
      : null;
  }

  async markPaidByOrderCode(
    orderCode: string,
    amount: number,
    reason = 'SePay webhook',
  ): Promise<OrderEntity | null> {
    const client = await this.db.connect();

    try {
      await client.query('begin');
      const order = await this.getOrderByCodeForUpdate(client, orderCode);

      if (!order) {
        await client.query('commit');
        return null;
      }

      if (order.status === 'success') {
        await client.query('commit');
        return order;
      }

      if (amount < Number(order.totalAmount)) {
        await client.query('commit');
        return null;
      }

      const paidOrder = await this.setStatus(client, order.id, {
        reason,
        status: 'success',
      });
      await this.insertStatusTracking(client, order.id, order.status, {
        reason,
        status: 'success',
      });
      await client.query('commit');

      return paidOrder;
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async createOrder(input: CreateOrderDto): Promise<OrderEntity> {
    const client = await this.db.connect();

    try {
      return await this.createOrderTransaction(client, input);
    } finally {
      client.release();
    }
  }

  async updateStatus(
    id: string,
    input: UpdateOrderStatusDto,
  ): Promise<OrderEntity> {
    const client = await this.db.connect();

    try {
      return await this.updateStatusTransaction(client, id, input);
    } finally {
      client.release();
    }
  }

  async updateMyOrder(id: string, input: UpdateMyOrderDto): Promise<OrderEntity> {
    const client = await this.db.connect();

    try {
      await client.query('begin');
      await this.setCustomerOrder(client, id, input.shippingAddress);
      await Promise.all(
        input.items.map((item) =>
          this.setCustomerOrderItem(client, id, item.id, item.quantity),
        ),
      );
      await this.refreshTotalAmount(client, id);
      await client.query('commit');

      return this.getOrderById(id, ['items']) as Promise<OrderEntity>;
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async createDeliveryTracking(
    id: string,
    input: CreateDeliveryTrackingDto,
  ): Promise<void> {
    const sql = `insert into order_delivery_trackings(order_id,carrier_name,tracking_code,delivery_status,note)
      values ($1,$2,$3,$4,$5)`;

    await this.db.query(sql, [
      id,
      input.carrierName,
      input.trackingCode,
      input.deliveryStatus,
      input.note,
    ]);
  }

  async createReturnReason(
    id: string,
    input: CreateReturnReasonDto,
  ): Promise<void> {
    const sql = `insert into order_return_reasons(order_id,order_item_id,reason,evidence)
      values ($1,$2,$3,$4)`;

    await this.db.query(sql, [
      id,
      input.orderItemId ?? null,
      input.reason,
      input.evidence ?? {},
    ]);
  }

  async createCancelReason(
    id: string,
    input: CreateCancelReasonDto,
  ): Promise<void> {
    const sql = `insert into order_cancel_reasons(order_id,reason,source)
      values ($1,$2,$3)`;

    await this.db.query(sql, [id, input.reason, input.source ?? 'customer']);
  }

  async createWarehouseExport(
    id: string,
    input: CreateWarehouseExportDto,
  ): Promise<void> {
    const sql = `insert into warehouse_exports(order_id,product_id,quantity,export_reason,note)
      values ($1,$2,$3,$4,$5)`;

    await this.db.query(sql, [
      id,
      input.productId,
      input.quantity,
      input.exportReason,
      input.note,
    ]);
  }

  private async createOrderTransaction(
    client: PoolClient,
    input: CreateOrderDto,
  ): Promise<OrderEntity> {
    await client.query('begin');
    const order = await this.insertOrder(client, input);
    await Promise.all(
      input.items.map((item) => this.insertItem(client, order.id, item)),
    );
    await client.query('commit');

    return this.getOrderById(order.id, ['items']) as Promise<OrderEntity>;
  }

  private async updateStatusTransaction(
    client: PoolClient,
    id: string,
    input: UpdateOrderStatusDto,
  ): Promise<OrderEntity> {
    await client.query('begin');
    const currentOrder = await this.getOrderByIdForUpdate(client, id);
    const fromStatus = currentOrder?.status ?? null;
    const order = await this.setStatus(client, id, input);
    await this.insertStatusTracking(client, id, fromStatus, input);

    if (currentOrder && this.shouldRefundWalletPayment(currentOrder, input.status)) {
      await this.refundWalletPaymentForOrder(
        client,
        currentOrder,
        input.reason ?? `Hoan tien don hang ${currentOrder.orderCode}`,
      );
    }

    await client.query('commit');

    return order;
  }

  private async insertOrder(
    client: PoolClient,
    input: CreateOrderDto,
  ): Promise<OrderEntity> {
    const sql = `insert into orders(order_code,user_id,customer_name,customer_phone,customer_email,
      shipping_address,total_amount,not_order_reason,payment_method,status,order_success_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      returning ${this.getColumns()}`;
    const { rows } = await client.query<OrderRow>(
      sql,
      this.getOrderValues(input),
    );

    return this.toOrder(rows[0]);
  }

  private async insertItem(
    client: PoolClient,
    orderId: string,
    item: CreateOrderItemDto,
  ): Promise<void> {
    const sql = `insert into order_items(order_id,product_id,product_name,quantity,unit_price,total_price)
      values ($1,$2,$3,$4,$5,$6)`;

    await client.query(sql, [
      orderId,
      item.productId,
      item.productName,
      item.quantity,
      item.unitPrice,
      item.quantity * item.unitPrice,
    ]);
  }

  private async setCustomerOrder(
    client: PoolClient,
    id: string,
    shippingAddress: string,
  ): Promise<void> {
    const sql = `update orders
      set shipping_address = $2,
        customer_edit_count = customer_edit_count + 1,
        customer_edited_at = now(),
        updated_at = now()
      where id = $1 and deleted_at is null`;

    await client.query(sql, [id, shippingAddress]);
  }

  private async setCustomerOrderItem(
    client: PoolClient,
    orderId: string,
    itemId: string,
    quantity: number,
  ): Promise<void> {
    const sql = quantity > 0
      ? `update order_items set quantity = $3, total_price = unit_price * $3, updated_at = now()
        where id = $2 and order_id = $1 and deleted_at is null`
      : `update order_items set deleted_at = now(), updated_at = now()
        where id = $2 and order_id = $1 and deleted_at is null`;
    const values = quantity > 0 ? [orderId, itemId, quantity] : [orderId, itemId];

    await client.query(sql, values);
  }

  private async refreshTotalAmount(
    client: PoolClient,
    id: string,
  ): Promise<void> {
    const sql = `update orders set total_amount = coalesce((
        select sum(total_price) from order_items where order_id = $1 and deleted_at is null
      ), 0), updated_at = now()
      where id = $1 and deleted_at is null`;

    await client.query(sql, [id]);
  }

  private async getOrderByIdForUpdate(
    client: PoolClient,
    id: string,
  ): Promise<OrderEntity | null> {
    const sql = `select ${this.getColumns()} from orders
      where id = $1 and deleted_at is null
      for update`;
    const { rows } = await client.query<OrderRow>(sql, [id]);

    return rows[0] ? this.toOrder(rows[0]) : null;
  }

  private async getOrderByCodeForUpdate(
    client: PoolClient,
    orderCode: string,
  ): Promise<OrderEntity | null> {
    const sql = `select ${this.getColumns()} from orders
      where lower(order_code) = lower($1) and deleted_at is null
      for update`;
    const { rows } = await client.query<OrderRow>(sql, [orderCode]);

    return rows[0] ? this.toOrder(rows[0]) : null;
  }

  private shouldRefundWalletPayment(
    order: OrderEntity,
    nextStatus: string,
  ): boolean {
    const refundableStatuses = ['cancelled', 'returned'];

    return (
      order.paymentMethod === 'wallet' &&
      Boolean(order.userId) &&
      !refundableStatuses.includes(order.status) &&
      refundableStatuses.includes(nextStatus)
    );
  }

  private async refundWalletPaymentForOrder(
    client: PoolClient,
    order: OrderEntity,
    reason: string,
  ): Promise<void> {
    if (!order.userId) {
      return;
    }

    const refundReference = `${order.orderCode}:refund`;
    const metadata = JSON.stringify({
      orderCode: order.orderCode,
      refundReason: reason,
    });

    const sql = `with wallet as (
        select id from pay_wallets where user_id = $1 for update
      ),
      paid as (
        select coalesce(sum(amount), 0) as amount
        from pay_transactions
        where wallet_id = (select id from wallet)
          and type = 'order_payment'
          and status = 'success'
          and external_reference = $2
      ),
      inserted as (
        insert into pay_transactions(
          wallet_id,type,amount,status,provider,description,external_reference,metadata
        )
        select
          (select id from wallet),
          'order_refund',
          paid.amount,
          'success',
          'wallet',
          $3,
          $4,
          $5
        from paid
        where paid.amount > 0
        on conflict (external_reference) where external_reference is not null do nothing
        returning wallet_id, amount
      )
      update pay_wallets
      set balance = balance + inserted.amount,
        updated_at = now()
      from inserted
      where pay_wallets.id = inserted.wallet_id`;

    await client.query(sql, [
      order.userId,
      order.orderCode,
      reason,
      refundReference,
      metadata,
    ]);
  }

  private async setStatus(
    client: PoolClient,
    id: string,
    input: UpdateOrderStatusDto,
  ): Promise<OrderEntity> {
    const sql = `update orders set status = $2, order_success_at = $3, updated_at = now()
      where id = $1 and deleted_at is null returning ${this.getColumns()}`;
    const successAt = input.status === 'success' ? new Date() : null;
    const { rows } = await client.query<OrderRow>(sql, [
      id,
      input.status,
      successAt,
    ]);

    return this.toOrder(rows[0]);
  }

  private async insertStatusTracking(
    client: PoolClient,
    id: string,
    fromStatus: string | null,
    input: UpdateOrderStatusDto,
  ): Promise<void> {
    const sql = `insert into order_status_trackings(order_id,from_status,to_status,reason)
      values ($1,$2,$3,$4)`;

    await client.query(sql, [id, fromStatus, input.status, input.reason]);
  }

  private async includeOrders(
    orders: OrderEntity[],
    include: string[],
  ): Promise<OrderEntity[]> {
    if (orders.length === 0) {
      return orders;
    }

    const ids = orders.map((order) => order.id);

    if (include.includes('items')) {
      const items = await this.getItems(ids);
      orders.forEach((order) => (order.items = items.get(order.id) ?? []));
    }

    if (include.includes('cancelReasons')) {
      const cancelReasons = await this.getCancelReasons(ids);
      orders.forEach(
        (order) => (order.cancelReasons = cancelReasons.get(order.id) ?? []),
      );
    }

    return orders;
  }

  private async getCancelReasons(
    ids: string[],
  ): Promise<Map<string, OrderCancelReasonEntity[]>> {
    const sql = `select id,order_id,reason,source,created_at
      from order_cancel_reasons
      where order_id = any($1) and deleted_at is null
      order by created_at desc`;
    const { rows } = await this.db.query<OrderCancelReasonRow>(sql, [ids]);
    const map = new Map<string, OrderCancelReasonEntity[]>();

    rows.forEach((row) =>
      map.set(row.order_id, [
        ...(map.get(row.order_id) ?? []),
        {
          id: row.id,
          orderId: row.order_id,
          reason: row.reason,
          source: row.source,
          createdAt: row.created_at,
        },
      ]),
    );

    return map;
  }

  private async getItems(
    ids: string[],
  ): Promise<Map<string, OrderItemEntity[]>> {
    const sql = `select id,order_id,product_id,product_name,quantity,unit_price,total_price
      from order_items where order_id = any($1) and deleted_at is null`;
    const { rows } = await this.db.query<OrderItemRow>(sql, [ids]);

    return this.toItemMap(rows);
  }

  private getSearchQuery(input: OrderQueryDto): QueryData {
    const values: unknown[] = [];
    const where = ['deleted_at is null'];

    this.setSearchWhere(input, values, where);
    this.setUserWhere(input, values, where);
    this.setStatusWhere(input, values, where);

    return {
      sql: this.getSearchSql(where, values.length),
      values: [...values, input.limit ?? 20, input.offset ?? 0],
    };
  }

  private setSearchWhere(
    input: OrderQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.q) {
      return;
    }

    values.push(`%${input.q}%`);
    where.push(
      `(order_code ilike $${values.length} or customer_name ilike $${values.length})`,
    );
  }

  private setStatusWhere(
    input: OrderQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.status) {
      return;
    }

    values.push(input.status);
    where.push(`status = $${values.length}`);
  }

  private setUserWhere(
    input: OrderQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.userId) {
      return;
    }

    values.push(input.userId);
    where.push(`user_id = $${values.length}`);
  }

  private getSearchSql(where: string[], count: number): string {
    return `select ${this.getColumns()} from orders where ${where.join(' and ')}
      order by updated_at desc limit $${count + 1} offset $${count + 2}`;
  }

  private getOrderValues(input: CreateOrderDto): unknown[] {
    return [
      this.getOrderCode(),
      input.userId ?? null,
      input.customerName,
      input.customerPhone,
      input.customerEmail ?? null,
      input.shippingAddress,
      this.getTotal(input.items),
      input.notOrderReason ?? null,
      input.paymentMethod ?? 'bank_transfer',
      input.initialStatus ?? 'pending',
      input.initialStatus === 'success' ? new Date() : null,
    ];
  }

  private getOrderCode(): string {
    return `ORD-${Date.now()}-${randomUUID().slice(0, 8)}`;
  }

  private getTotal(items: CreateOrderItemDto[]): number {
    return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }

  private getColumns(): string {
    return `id,order_code,user_id,customer_name,customer_phone,customer_email,shipping_address,
      status,total_amount,order_success_at,payment_method,not_order_reason,customer_edit_count,customer_edited_at`;
  }

  private toOrder(row: OrderRow): OrderEntity {
    return {
      id: row.id,
      orderCode: row.order_code,
      userId: row.user_id,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      customerEmail: row.customer_email,
      shippingAddress: row.shipping_address,
      status: row.status,
      totalAmount: row.total_amount,
      orderSuccessAt: row.order_success_at,
      paymentMethod: row.payment_method,
      notOrderReason: row.not_order_reason,
      customerEditCount: row.customer_edit_count,
      customerEditedAt: row.customer_edited_at,
    };
  }

  private toItemMap(rows: OrderItemRow[]): Map<string, OrderItemEntity[]> {
    const map = new Map<string, OrderItemEntity[]>();
    rows.forEach((row) =>
      map.set(row.order_id, [
        ...(map.get(row.order_id) ?? []),
        this.toItem(row),
      ]),
    );

    return map;
  }

  private toItem(row: OrderItemRow): OrderItemEntity {
    return {
      id: row.id,
      productId: row.product_id,
      productName: row.product_name,
      quantity: row.quantity,
      unitPrice: row.unit_price,
      totalPrice: row.total_price,
    };
  }
}

interface QueryData {
  sql: string;
  values: unknown[];
}

interface OrderRow {
  id: string;
  order_code: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  status: string;
  total_amount: string;
  order_success_at: Date | null;
  payment_method: string;
  not_order_reason: string | null;
  customer_edit_count: number;
  customer_edited_at: Date | null;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: string;
  total_price: string;
}

interface OrderCancelReasonRow {
  id: string;
  order_id: string;
  reason: string;
  source: string;
  created_at: Date;
}
