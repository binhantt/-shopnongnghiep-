import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import { RepositoryLogger } from '../../../shared/logging/repository-logger';
import { TimingService } from '../../observability/timing';
import type { CreateTopupDto, SePayWebhookDto } from '../dto/pay.dto';
import type {
  AdminPayWalletEntity,
  PayTransactionEntity,
  PayWalletEntity,
} from '../entities/pay-wallet.entity';
import type { PayRepositoryPort } from './pay-repository.port';

@Injectable()
export class PayRepository implements PayRepositoryPort {
  private readonly log: RepositoryLogger;

  constructor(
    @Inject(PG_POOL) private readonly db: Pool,
    private readonly timing: TimingService,
  ) {
    this.log = new RepositoryLogger(PayRepository.name, (ms) =>
      this.timing.recordDbQuery(ms),
    );
  }

  async debitWalletForOrder(input: {
    amount: number;
    description: string;
    orderCode: string;
    userId: string;
  }): Promise<PayWalletEntity> {
    return this.log.measure('debitWalletForOrder', async () => {
      const client = await this.db.connect();

      try {
        await client.query('begin');
        const wallet = await this.ensureWallet(input.userId, client);
        const amount = Math.max(0, Number(input.amount || 0));

        const updated = await client.query(
          `update pay_wallets set balance = balance - $2, updated_at = now()
            where id = $1 and balance >= $2`,
          [wallet.id, amount],
        );

        if (updated.rowCount !== 1) {
          throw new BadRequestException('Số dư ví không đủ để thanh toán');
        }

        await client.query(
          `insert into pay_transactions(wallet_id,type,amount,status,provider,description,external_reference,metadata)
            values ($1,'order_payment',$2,'success','wallet',$3,$4,$5)`,
          [
            wallet.id,
            amount,
            input.description,
            input.orderCode,
            JSON.stringify({ orderCode: input.orderCode }),
          ],
        );
        await client.query('commit');

        return this.getWallet(input.userId);
      } catch (error) {
        await client.query('rollback');
        throw error;
      } finally {
        client.release();
      }
    });
  }

  async getWallet(userId: string): Promise<PayWalletEntity> {
    return this.log.measure('getWallet', async () => {
      const wallet = await this.ensureWallet(userId);
      const transactions = await this.getTransactions(wallet.id);

      return { ...wallet, transactions };
    });
  }

  async listAdminWallets(input: {
    limit?: number;
    q?: string;
  } = {}): Promise<AdminPayWalletEntity[]> {
    const limit = Math.min(Math.max(Number(input.limit ?? 100), 1), 200);
    const q = input.q?.trim() ?? '';
    const params: Array<number | string> = [limit];
    const where = q
      ? `and (
          u.email ilike $2
          or u.full_name ilike $2
          or coalesce(u.attributes->>'phone', '') ilike $2
          or 'PAY' || upper(left(replace(w.id::text, '-', ''), 12)) ilike $2
        )`
      : '';

    if (q) {
      params.push(`%${q}%`);
    }

    const sql = `select
        w.id,
        w.user_id,
        w.balance,
        u.email,
        u.full_name,
        u.attributes->>'phone' as phone
      from pay_wallets w
      join users u on u.id = w.user_id
      where u.deleted_at is null
      ${where}
      order by w.updated_at desc
      limit $1`;
    const { rows } = await this.db.query<AdminWalletRow>(sql, params);

    return Promise.all(
      rows.map(async (row) => {
        const wallet = this.toWallet(row);
        const transactions = await this.getTransactions(wallet.id);

        return {
          ...wallet,
          transactions,
          user: {
            email: row.email,
            fullName: row.full_name,
            phone: row.phone,
          },
        };
      }),
    );
  }

  async adminManualTopup(input: {
    amount: number;
    adminUserId: string;
    description: string;
    userId: string;
  }): Promise<PayWalletEntity> {
    const client = await this.db.connect();

    try {
      await client.query('begin');
      const wallet = await this.ensureWallet(input.userId, client);
      const amount = Math.max(0, Number(input.amount || 0));

      await client.query(
        'update pay_wallets set balance = balance + $2, updated_at = now() where id = $1',
        [wallet.id, amount],
      );
      await client.query(
        `insert into pay_transactions(
            wallet_id,type,amount,status,provider,description,metadata
          ) values ($1,'manual_topup',$2,'success','admin_manual',$3,$4)`,
        [
          wallet.id,
          amount,
          input.description,
          JSON.stringify({ adminUserId: input.adminUserId }),
        ],
      );
      await client.query('commit');

      return this.getWallet(input.userId);
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async handleSePayWebhook(
    input: SePayWebhookDto,
  ): Promise<PayWalletEntity | null> {
    const amount = this.getAmount(input.transferAmount ?? 0);

    if (
      input.transferType?.toLowerCase() !== 'in' ||
      amount <= 0
    ) {
      return null;
    }

    const wallet = await this.findWalletByPaymentContent(input.content ?? '');

    if (!wallet) {
      return null;
    }

    const client = await this.db.connect();

    try {
      await client.query('begin');
      const inserted = await this.insertWebhookTransaction(
        client,
        wallet.id,
        input,
      );

      if (!inserted) {
        await client.query('commit');
        return null;
      }

      await client.query(
        'update pay_wallets set balance = balance + $2, updated_at = now() where id = $1',
        [wallet.id, amount],
      );

      await client.query('commit');

      return this.getWallet(wallet.userId);
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async recordWebhookEvent(input: {
    payload: SePayWebhookDto;
    reference?: string;
    source: string;
    status: string;
  }): Promise<void> {
    const sql = `insert into pay_webhook_events(source,status,reference,payload)
      values ($1,$2,$3,$4)`;

    await this.db.query(sql, [
      input.source,
      input.status,
      input.reference ?? null,
      JSON.stringify(input.payload),
    ]);
  }

  async topup(userId: string, input: CreateTopupDto): Promise<PayWalletEntity> {
    const client = await this.db.connect();

    try {
      await client.query('begin');
      const wallet = await this.ensureWallet(userId, client);
      const amount = Math.max(0, Number(input.amount || 0));

      await client.query(
        'update pay_wallets set balance = balance + $2, updated_at = now() where id = $1',
        [wallet.id, amount],
      );
      await client.query(
        `insert into pay_transactions(wallet_id,type,amount,status,provider,description)
          values ($1,'topup',$2,'success',$3,$4)`,
        [
          wallet.id,
          amount,
          input.provider ?? 'auto',
          input.description ?? 'Nap tien tu dong',
        ],
      );
      await client.query('commit');

      return this.getWallet(userId);
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  private async ensureWallet(
    userId: string,
    client: Pool | PoolClient = this.db,
  ): Promise<WalletRowEntity> {
    const sql = `insert into pay_wallets(user_id) values ($1)
      on conflict (user_id) do update set updated_at = pay_wallets.updated_at
      returning id,user_id,balance`;
    const { rows } = await client.query<WalletRow>(sql, [userId]);

    return this.toWallet(rows[0]);
  }

  private async findWalletByPaymentContent(
    content: string,
  ): Promise<WalletRowEntity | null> {
    const paymentCode = this.getPaymentCodeFromContent(content);

    if (!paymentCode) {
      return null;
    }

    const sql = `select id,user_id,balance from pay_wallets
      where 'PAY' || upper(left(replace(id::text, '-', ''), 12)) = $1`;
    const { rows } = await this.db.query<WalletRow>(sql, [paymentCode]);

    return rows[0] ? this.toWallet(rows[0]) : null;
  }

  private getPaymentCodeFromContent(content: string): string | null {
    const match = content.toUpperCase().match(/\bPAY[A-F0-9]{12}\b/);

    return match?.[0] ?? null;
  }

  private async insertWebhookTransaction(
    client: PoolClient,
    walletId: string,
    input: SePayWebhookDto,
  ): Promise<boolean> {
    const externalReference = String(
      input.id ??
        input.referenceCode ??
        input.reference_number ??
        `${input.content ?? input.transaction_content ?? ''}:${
          input.transferAmount ?? input.amount_in ?? ''
        }`,
    );
    const sql = `insert into pay_transactions(
        wallet_id,type,amount,status,provider,description,external_reference,metadata
      ) values ($1,'sepay_topup',$2,'success',$3,$4,$5,$6)
      on conflict (external_reference) where external_reference is not null do nothing`;
    const result = await client.query(sql, [
      walletId,
      Number(input.transferAmount),
      input.gateway ?? input.bank_brand_name ?? 'sepay',
      input.content ?? input.transaction_content ?? input.description ?? '',
      externalReference,
      JSON.stringify(input),
    ]);

    return result.rowCount === 1;
  }

  private async getTransactions(
    walletId: string,
  ): Promise<PayTransactionEntity[]> {
    const sql = `select id,type,amount,status,provider,description,created_at,external_reference
      from pay_transactions where wallet_id = $1 order by created_at desc limit 20`;
    const { rows } = await this.db.query<TransactionRow>(sql, [walletId]);

    return rows.map((row) => ({
      id: row.id,
      type: row.type,
      amount: row.amount,
      status: row.status,
      provider: row.provider,
      description: row.description,
      externalReference: row.external_reference,
      createdAt: row.created_at,
    }));
  }

  private toWallet(row: WalletRow): WalletRowEntity {
    return {
      id: row.id,
      userId: row.user_id,
      balance: row.balance,
      paymentCode: this.getPaymentCode(row.id),
    };
  }

  private getPaymentCode(walletId: string): string {
    return `PAY${walletId.replaceAll('-', '').slice(0, 12).toUpperCase()}`;
  }

  private getAmount(value: number | string): number {
    if (typeof value === 'number') {
      return value;
    }

    return Number(value.replaceAll(',', '').trim());
  }
}

interface WalletRowEntity {
  id: string;
  userId: string;
  balance: string;
  paymentCode: string;
}

interface WalletRow {
  id: string;
  user_id: string;
  balance: string;
}

interface AdminWalletRow extends WalletRow {
  email: string;
  full_name: string;
  phone: string | null;
}

interface TransactionRow {
  id: string;
  type: string;
  amount: string;
  status: string;
  provider: string | null;
  description: string | null;
  external_reference: string | null;
  created_at: Date;
}
