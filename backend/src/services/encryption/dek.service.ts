import { Injectable } from '@nestjs/common';
import { getRandomBytes } from './utils/crypto.util';

const DEK_SIZE = 32;

@Injectable()
export class DekService {
  generateDek(): Buffer {
    return getRandomBytes(DEK_SIZE);
  }
}
