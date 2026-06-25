import { Injectable, UnauthorizedException } from '@nestjs/common';
import { getEnv } from '../../shared/env';
import { decryptAesGcm, encryptAesGcm } from './utils/aes.util';
import { fromBase64, sha256 } from './utils/crypto.util';

const DEFAULT_KEY_ID = 'local-master-key';
const DEK_WRAP_AAD_PREFIX = 'dek-wrap:';

@Injectable()
export class KmsService {
  getKeyId(): string {
    return getEnv('ENCRYPTION_KEY_ID', DEFAULT_KEY_ID);
  }

  wrapDek(dek: Buffer): string {
    const encrypted = encryptAesGcm(dek, this.getMasterKey(), this.getDekAad());

    return [encrypted.iv, encrypted.tag, encrypted.ciphertext].join('.');
  }

  unwrapDek(encryptedDek: string): Buffer {
    const [iv, tag, ciphertext] = encryptedDek.split('.');

    if (!iv || !tag || !ciphertext) {
      throw new UnauthorizedException('Encrypted DEK không hợp lệ');
    }

    return decryptAesGcm(
      {
        ciphertext,
        iv,
        tag,
      },
      this.getMasterKey(),
      this.getDekAad(),
    );
  }

  private getMasterKey(): Buffer {
    const configuredKey = getEnv('ENCRYPTION_MASTER_KEY');

    if (!configuredKey) {
      if (getEnv('NODE_ENV') === 'production') {
        throw new UnauthorizedException('Thieu ENCRYPTION_MASTER_KEY');
      }

      return sha256('shopnongnghiep-local-development-master-key');
    }

    const decoded = fromBase64(configuredKey);

    if (decoded.length === 32) {
      return decoded;
    }

    return sha256(configuredKey);
  }

  private getDekAad(): string {
    return `${DEK_WRAP_AAD_PREFIX}${this.getKeyId()}`;
  }
}
