import { createHash } from 'crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { getEnv } from '../../shared/env';

@Injectable()
export class PayGatewayService {
  private readonly logger = new Logger(PayGatewayService.name);

  authorizeAutoTopup(userId: string, amount: number): GatewayAuthorization {
    const key = getEnv('PAY_AUTO_TOPUP_KEY');

    if (!key) {
      if (getEnv('NODE_ENV') === 'production') {
        this.logger.fatal(
          '[PayGateway] PAY_AUTO_TOPUP_KEY is not configured — auto topup disabled in production',
        );
        throw new BadRequestException('Chua cau hinh PAY_AUTO_TOPUP_KEY');
      }

      this.logger.warn(
        '[PayGateway] PAY_AUTO_TOPUP_KEY not set — using development fallback key',
      );
    }

    const issuedAt = Date.now();
    const configuredKey = key || 'local-pay-topup-development-key';

    return {
      provider: 'auto',
      reference: this.getReference(configuredKey, userId, amount, issuedAt),
    };
  }

  private getReference(
    key: string,
    userId: string,
    amount: number,
    issuedAt: number,
  ): string {
    return createHash('sha256')
      .update(`${key}:${userId}:${amount}:${issuedAt}`)
      .digest('hex')
      .slice(0, 24);
  }
}

interface GatewayAuthorization {
  provider: string;
  reference: string;
}
