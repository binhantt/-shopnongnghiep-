import { Module } from '@nestjs/common';
import { DekService } from './dek.service';
import { EncryptionService } from './encryption.service';
import { KmsService } from './kms.service';

@Module({
  providers: [DekService, EncryptionService, KmsService],
  exports: [EncryptionService, KmsService],
})
export class EncryptionModule {}
