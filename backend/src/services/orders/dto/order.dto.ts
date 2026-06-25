export interface OrderQueryDto {
  q?: string;
  userId?: string;
  status?: string;
  include?: string[];
  limit?: number;
  offset?: number;
}

export interface CreateOrderDto {
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  initialStatus?: string;
  shippingAddress: string;
  notOrderReason?: string;
  paymentMethod?: 'bank_transfer' | 'wallet' | 'cod';
  items: CreateOrderItemDto[];
}

export interface CreateOrderItemDto {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface UpdateOrderStatusDto {
  status: string;
  reason?: string;
}

export interface UpdateMyOrderDto {
  shippingAddress: string;
  items: UpdateMyOrderItemDto[];
}

export interface UpdateMyOrderItemDto {
  id: string;
  quantity: number;
}

export interface CreateDeliveryTrackingDto {
  carrierName?: string;
  trackingCode?: string;
  deliveryStatus: string;
  note?: string;
}

export interface CreateReturnReasonDto {
  orderItemId?: string;
  reason: string;
  evidence?: Record<string, unknown>;
}

export interface CreateCancelReasonDto {
  reason: string;
  source?: string;
}

export interface CreateWarehouseExportDto {
  productId: string;
  quantity: number;
  exportReason: string;
  note?: string;
}
