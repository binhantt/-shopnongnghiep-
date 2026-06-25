export interface PayTransactionEntity {
  id: string;
  type: string;
  amount: string;
  status: string;
  provider: string | null;
  description: string | null;
  externalReference: string | null;
  createdAt: Date;
}

export interface PayWalletEntity {
  id: string;
  userId: string;
  balance: string;
  paymentCode: string;
  transactions: PayTransactionEntity[];
}

export interface AdminPayWalletEntity extends PayWalletEntity {
  user: {
    email: string;
    fullName: string;
    phone: string | null;
  };
}
