export interface AddCartItemDto {
  productId: string;
  quantity?: number;
}

export interface UpdateCartItemDto {
  quantity: number;
}

export interface CheckoutCartDto {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  paymentMethod?: 'bank_transfer' | 'wallet' | 'cod';
  shippingAddress: string;
}
