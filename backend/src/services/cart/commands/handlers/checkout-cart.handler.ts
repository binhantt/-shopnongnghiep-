import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { OrderCreatedHandler } from '../../../orders/events/handlers/order-created.handler';
import { OrderCreatedEvent } from '../../../orders/events/order-created.event';
import { IDENTITY_REPOSITORY } from '../../../identity/repositories/identity-repository.port';
import type { IdentityRepositoryPort } from '../../../identity/repositories/identity-repository.port';
import { ORDER_REPOSITORY } from '../../../orders/repositories/order-repository.port';
import type { OrderRepositoryPort } from '../../../orders/repositories/order-repository.port';
import { PAY_REPOSITORY } from '../../../pay/repositories/pay-repository.port';
import type { PayRepositoryPort } from '../../../pay/repositories/pay-repository.port';
import { CartCheckedOutEvent } from '../../events/cart-checked-out.event';
import { CartCheckedOutHandler } from '../../events/handlers/cart-checked-out.handler';
import { CART_REPOSITORY } from '../../repositories/cart-repository.port';
import type { CartRepositoryPort } from '../../repositories/cart-repository.port';
import type { CheckoutCartCommand } from '../checkout-cart.command';

@Injectable()
export class CheckoutCartHandler {
  constructor(
    @Inject(CART_REPOSITORY)
    private readonly cartRepo: CartRepositoryPort,
    private readonly cartCheckedOut: CartCheckedOutHandler,
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepo: OrderRepositoryPort,
    private readonly orderCreated: OrderCreatedHandler,
    @Inject(PAY_REPOSITORY)
    private readonly payRepo: PayRepositoryPort,
    @Inject(IDENTITY_REPOSITORY)
    private readonly identityRepo: IdentityRepositoryPort,
  ) {}

  async execute(command: CheckoutCartCommand) {
    const items = await this.cartRepo.getCartItems(command.userId);

    if (items.length === 0) {
      throw new BadRequestException('Giỏ hàng đang trống');
    }

    const paymentMethod = command.input.paymentMethod ?? 'bank_transfer';
    const totalAmount = items.reduce(
      (sum, item) => sum + Number(item.unitPrice) * item.quantity,
      0,
    );

    if (paymentMethod === 'wallet') {
      const wallet = await this.payRepo.getWallet(command.userId);

      if (Number(wallet.balance) < totalAmount) {
        throw new BadRequestException('Số dư ví không đủ để thanh toán');
      }
    }

    const user = await this.identityRepo.getSafeUserById(command.userId);
    const attributes = user?.attributes ?? {};
    const customerName = command.input.customerName || user?.fullName || '';
    const customerPhone =
      command.input.customerPhone || this.getAttributeText(attributes, 'phone');
    const customerEmail = command.input.customerEmail || user?.email;
    const shippingAddress = this.getFullShippingAddress(
      command.input.shippingAddress,
      attributes,
    );

    if (!customerName || !customerPhone || !shippingAddress) {
      throw new BadRequestException('Thông tin đặt hàng không hợp lệ');
    }

    let order = await this.orderRepo.createOrder({
      userId: command.userId,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      paymentMethod,
      items: items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
      })),
    });

    if (paymentMethod === 'wallet') {
      await this.payRepo.debitWalletForOrder({
        amount: Number(order.totalAmount),
        description: `Thanh toán đơn hàng ${order.orderCode}`,
        orderCode: order.orderCode,
        userId: command.userId,
      });
      order = (await this.orderRepo.markPaidByOrderCode(
        order.orderCode,
        Number(order.totalAmount),
        'Thanh toan bang so du vi',
      )) ?? order;
    }

    await this.cartRepo.clearCart(command.userId);
    this.orderCreated.handle(new OrderCreatedEvent(order));
    this.cartCheckedOut.handle(new CartCheckedOutEvent(order));

    return order;
  }

  private getFullShippingAddress(
    inputAddress: string,
    attributes: Record<string, unknown>,
  ): string {
    const parts = [inputAddress.trim()];
    const locationParts = [
      this.getAttributeText(attributes, 'ward'),
      this.getAttributeText(attributes, 'district'),
      this.getAttributeText(attributes, 'province'),
    ]
      .map((value) => value.trim())
      .filter(Boolean);

    for (const part of locationParts) {
      if (!this.hasAddressPart(parts.join(', '), part)) {
        parts.push(part);
      }
    }

    return Array.from(new Set(parts.filter(Boolean))).join(', ');
  }

  private hasAddressPart(address: string, part: string): boolean {
    return address.toLowerCase().includes(part.toLowerCase());
  }

  private getAttributeText(
    attributes: Record<string, unknown>,
    key: string,
  ): string {
    const value = attributes[key];

    return typeof value === 'string' ? value.trim() : '';
  }
}
