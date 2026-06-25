import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type {
  EmailLoginDto,
  EmailRegisterDto,
  GoogleLoginDto,
  ChangePasswordDto,
} from '../dto/auth.dto';
import { AuthBody, AuthInputValidator } from './auth-input.validator';

@Injectable()
export class EmailLoginPipe implements PipeTransform {
  transform(value: AuthBody): EmailLoginDto {
    this.assertObject(value);

    return new AuthInputValidator().getEmailLogin(value);
  }

  private assertObject(value: AuthBody): void {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Body không hợp lệ');
    }
  }
}

@Injectable()
export class EmailRegisterPipe implements PipeTransform {
  transform(value: AuthBody): EmailRegisterDto {
    this.assertObject(value);

    return new AuthInputValidator().getEmailRegister(value);
  }

  private assertObject(value: AuthBody): void {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Body không hợp lệ');
    }
  }
}

@Injectable()
export class GoogleLoginPipe implements PipeTransform {
  transform(value: AuthBody): GoogleLoginDto {
    this.assertObject(value);

    return new AuthInputValidator().getGoogleLogin(value);
  }

  private assertObject(value: AuthBody): void {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Body không hợp lệ');
    }
  }
}

@Injectable()
export class ChangePasswordPipe implements PipeTransform {
  transform(value: AuthBody): ChangePasswordDto {
    this.assertObject(value);

    return new AuthInputValidator().getChangePassword(value);
  }

  private assertObject(value: AuthBody): void {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Body không hợp lệ');
    }
  }
}
