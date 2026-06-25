export interface PayTransaction {
  id: string;
  type: string;
  amount: string;
  status: string;
  provider: string | null;
  description: string | null;
  createdAt: string;
}

export interface PayWallet {
  id: string;
  userId: string;
  balance: string;
  paymentCode: string;
  transactions: PayTransaction[];
}

export interface TopupInput {
  amount: number;
  provider?: string;
  description?: string;
}

export interface ReconcileTopupInput {
  amount: number;
  payToken?: string;
  paymentContent: string;
}

export interface ReconcileTopupResult {
  matched: boolean;
  message?: string;
  wallet: PayWallet;
}

export interface PayQrConfig {
  accountName: string;
  accountNo: string;
  bankId: string;
  qrUrlTemplate?: string;
}

export interface PayTopupIntent extends PayQrConfig {
  amount: number;
  expiresAt: string;
  payRefreshToken: string;
  payToken: string;
  paymentContent: string;
}

export interface PayTopupIntentInput {
  amount: number;
  paymentContent: string;
}

export interface RefreshPayTopupIntentInput {
  payRefreshToken: string;
}

export interface PaymentGatewayCheckoutInput {
  orderCode: string;
  returnUrl?: string;
  paymentMethod?: "BANK_TRANSFER" | "CARD" | "NAPAS_BANK_TRANSFER";
}

export interface PaymentGatewayCheckout {
  action: string;
  fields: Record<string, string>;
}
