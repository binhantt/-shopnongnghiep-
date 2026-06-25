export interface OrderEntity {
  id: string;
  orderCode: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  status: string;
  totalAmount: string;
  orderSuccessAt: Date | null;
  paymentMethod?: string;
  notOrderReason: string | null;
  customerEditCount: number;
  customerEditedAt: Date | null;
  cancelReasons?: OrderCancelReasonEntity[];
  items?: OrderItemEntity[];
}

export interface OrderItemEntity {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

export interface OrderCancelReasonEntity {
  id: string;
  orderId: string;
  reason: string;
  source: string;
  createdAt: Date;
}
