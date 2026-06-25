export interface OrderItem {
  id?: string;
  productId?: string;
  productName: string;
  quantity: number;
  unitPrice?: string;
  totalPrice: string;
}

export interface Order {
  id?: string;
  orderCode: string;
  userId?: string | null;
  customerName?: string;
  customerEmail?: string | null;
  customerPhone?: string;
  status: string;
  totalAmount: string;
  shippingAddress: string;
  orderSuccessAt?: string | null;
  paymentMethod?: "bank_transfer" | "wallet" | "cod";
  notOrderReason?: string | null;
  customerEditCount?: number;
  customerEditedAt?: string | null;
  cancelReasons?: OrderCancelReason[];
  items: OrderItem[];
}

export interface OrderCancelReason {
  id: string;
  orderId: string;
  reason: string;
  source: string;
  createdAt: string;
}

export interface UpdateOrderInput {
  shippingAddress: string;
  items: {
    id: string;
    quantity: number;
  }[];
}
