import { Test } from '@nestjs/testing';
import { DekService } from './dek.service';
import { EncryptionService } from './encryption.service';
import { KmsService } from './kms.service';

describe('EncryptionService', () => {
  let service: EncryptionService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [DekService, EncryptionService, KmsService],
    }).compile();

    service = moduleRef.get(EncryptionService);
  });

  it('encrypts and decrypts payloads with aad', () => {
    const payload = service.encrypt({
      aad: 'user:1',
      plaintext: 'thong tin can bao mat',
    });

    expect(payload.algorithm).toBe('AES-256-GCM');
    expect(payload.ciphertext).not.toBe('thong tin can bao mat');
    expect(service.decrypt(payload, 'user:1')).toBe('thong tin can bao mat');
  });

  it('rejects payloads with the wrong aad', () => {
    const payload = service.encrypt({
      aad: 'user:1',
      plaintext: 'thong tin can bao mat',
    });

    expect(() => service.decrypt(payload, 'user:2')).toThrow();
  });

  it('rejects payloads with the wrong key id', () => {
    const payload = service.encrypt({
      plaintext: 'thong tin can bao mat',
    });

    expect(() => service.decrypt({ ...payload, keyId: 'unknown-key' })).toThrow(
      'KeyId khong khop',
    );
  });
});
