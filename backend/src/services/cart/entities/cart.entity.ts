export interface CartItemEntity {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

export interface CartEntity {
  items: CartItemEntity[];
  totalAmount: string;
}
