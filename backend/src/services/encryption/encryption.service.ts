import { BadRequestException, Injectable } from '@nestjs/common';
import type { EncryptDto } from './dto/encrypt.dto';
import type { EncryptedPayload } from './interfaces/encrypted-payload.interface';
import { decryptAesGcm, encryptAesGcm } from './utils/aes.util';
import { DekService } from './dek.service';
import { KmsService } from './kms.service';

@Injectable()
export class EncryptionService {
  constructor(
    private readonly dek: DekService,
    private readonly kms: KmsService,
  ) {}

  encrypt(input: EncryptDto): EncryptedPayload {
    const dek = this.dek.generateDek();
    const encrypted = encryptAesGcm(input.plaintext, dek, input.aad);

    return {
      algorithm: 'AES-256-GCM',
      ciphertext: encrypted.ciphertext,
      encryptedDek: this.kms.wrapDek(dek),
      iv: encrypted.iv,
      keyId: this.kms.getKeyId(),
      tag: encrypted.tag,
    };
  }

  decrypt(payload: EncryptedPayload, aad?: string): string {
    this.assertPayload(payload);

    const dek = this.kms.unwrapDek(payload.encryptedDek);
    const plaintext = decryptAesGcm(
      {
        ciphertext: payload.ciphertext,
        iv: payload.iv,
        tag: payload.tag,
      },
      dek,
      aad,
    );

    return plaintext.toString('utf8');
  }

  private assertPayload(payload: EncryptedPayload): void {
    if (payload.algorithm !== 'AES-256-GCM') {
      throw new BadRequestException('Thuật toán mã hóa không được hỗ trợ');
    }

    if (payload.keyId !== this.kms.getKeyId()) {
      throw new BadRequestException('KeyId không khớp');
    }

    if (
      !payload.ciphertext ||
      !payload.encryptedDek ||
      !payload.iv ||
      !payload.tag
    ) {
      throw new BadRequestException('Payload mã hóa không hợp lệ');
    }
  }
}
