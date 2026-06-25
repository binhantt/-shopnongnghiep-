import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(scryptCallback);

@Injectable()
export class PasswordService {
  async getHash(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const key = (await scrypt(password, salt, 64)) as Buffer;

    return `${salt}:${key.toString('hex')}`;
  }

  async isMatch(password: string, hash: string): Promise<boolean> {
    const [salt, stored] = hash.split(':');
    const key = (await scrypt(password, salt, 64)) as Buffer;
    const storedBuffer = Buffer.from(stored, 'hex');

    return timingSafeEqual(key, storedBuffer);
  }
}
