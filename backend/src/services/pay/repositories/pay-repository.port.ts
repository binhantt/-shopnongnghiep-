import type { CreateTopupDto, SePayWebhookDto } from '../dto/pay.dto';
import type {
  AdminPayWalletEntity,
  PayWalletEntity,
} from '../entities/pay-wallet.entity';

export const PAY_REPOSITORY = Symbol('PAY_REPOSITORY');

export interface PayRepositoryPort {
  debitWalletForOrder(input: {
    amount: number;
    description: string;
    orderCode: string;
    userId: string;
  }): Promise<PayWalletEntity>;
  adminManualTopup(input: {
    amount: number;
    adminUserId: string;
    description: string;
    userId: string;
  }): Promise<PayWalletEntity>;
  getWallet(userId: string): Promise<PayWalletEntity>;
  listAdminWallets(input?: {
    limit?: number;
    q?: string;
  }): Promise<AdminPayWalletEntity[]>;
  handleSePayWebhook(input: SePayWebhookDto): Promise<PayWalletEntity | null>;
  recordWebhookEvent(input: {
    payload: SePayWebhookDto;
    reference?: string;
    source: string;
    status: string;
  }): Promise<void>;
  topup(userId: string, input: CreateTopupDto): Promise<PayWalletEntity>;
}
