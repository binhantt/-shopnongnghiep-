export interface CreateTopupDto {
  amount: number;
  provider?: string;
  description?: string;
}

export interface AdminManualTopupDto {
  amount: number | string;
  description?: string;
  userId: string;
}

export interface ReconcileTopupDto {
  amount: number | string;
  paymentContent: string;
  payToken?: string;
}

export interface ReconcileTopupResultDto {
  matched: boolean;
  message?: string;
}

export interface CreatePaymentGatewayCheckoutDto {
  orderCode: string;
  returnUrl?: string;
  paymentMethod?: 'BANK_TRANSFER' | 'CARD' | 'NAPAS_BANK_TRANSFER';
}

export interface PaymentGatewayCheckoutDto {
  action: string;
  fields: Record<string, string>;
}

export interface PayQrConfigDto {
  accountName: string;
  accountNo: string;
  bankId: string;
  qrUrlTemplate?: string;
}

export interface CreatePayTopupIntentDto {
  amount: number | string;
  paymentContent: string;
}

export interface PayTopupIntentDto extends PayQrConfigDto {
  amount: number;
  expiresAt: string;
  payRefreshToken: string;
  payToken: string;
  paymentContent: string;
}

export interface RefreshPayTopupIntentDto {
  payRefreshToken: string;
}

export interface SePayWebhookDto {
  id?: number | string;
  timestamp?: number;
  notification_type?: string;
  order?: {
    id?: string;
    order_id?: string;
    order_status?: string;
    order_currency?: string;
    order_amount?: number | string;
    order_invoice_number?: string;
    order_description?: string;
  };
  transaction?: {
    id?: string;
    payment_method?: string;
    transaction_id?: string;
    transaction_type?: string;
    transaction_date?: string;
    transaction_status?: string;
    transaction_amount?: number | string;
    transaction_currency?: string;
    authentication_status?: string;
  };
  gateway?: string;
  bank_brand_name?: string;
  transactionDate?: string;
  transaction_date?: string;
  accountNumber?: string;
  account_number?: string;
  subAccount?: string;
  sub_account?: string;
  code?: string | null;
  content?: string;
  transaction_content?: string;
  description?: string;
  transferType?: string;
  transfer_type?: string;
  transferAmount?: number | string;
  transfer_amount?: number | string;
  amount_in?: number | string;
  amount_out?: number | string;
  accumulated?: number | string;
  referenceCode?: string;
  reference_code?: string;
  reference_number?: string;
}
