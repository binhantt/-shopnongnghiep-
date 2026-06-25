export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

export interface Cart {
  items: CartItem[];
  totalAmount: string;
}

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  paymentMethod: "bank_transfer" | "wallet" | "cod";
  shippingAddress: string;
}
