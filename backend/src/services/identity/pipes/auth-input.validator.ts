import { BadRequestException } from '@nestjs/common';
import type {
  EmailLoginDto,
  EmailRegisterDto,
  GoogleLoginDto,
  ChangePasswordDto,
} from '../dto/auth.dto';

export class AuthInputValidator {
  getEmailLogin(value: AuthBody): EmailLoginDto {
    this.assertEmail(value.email);
    this.assertPassword(value.password);

    return { email: value.email, password: value.password };
  }

  getEmailRegister(value: AuthBody): EmailRegisterDto {
    this.assertFullName(value.fullName);

    return { ...this.getEmailLogin(value), fullName: value.fullName };
  }

  getGoogleLogin(value: AuthBody): GoogleLoginDto {
    this.assertString(value.idToken, 'idToken');

    return { idToken: value.idToken };
  }

  getChangePassword(value: AuthBody): ChangePasswordDto {
    this.assertPassword(value.currentPassword);
    this.assertPassword(value.newPassword);

    return {
      currentPassword: value.currentPassword,
      newPassword: value.newPassword,
    };
  }

  private assertEmail(value: unknown): asserts value is string {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof value !== 'string' || !pattern.test(value)) {
      throw new BadRequestException('Email không hợp lệ');
    }
  }

  private assertPassword(value: unknown): asserts value is string {
    if (typeof value !== 'string' || value.length < 8) {
      throw new BadRequestException('Mật khẩu tối thiểu 8 ký tự');
    }
  }

  private assertFullName(value: unknown): asserts value is string {
    if (typeof value !== 'string' || value.trim().length < 2) {
      throw new BadRequestException('Họ tên không hợp lệ');
    }
  }

  private assertString(value: unknown, field: string): asserts value is string {
    if (typeof value !== 'string' || !value.trim()) {
      throw new BadRequestException(`${field} không hợp lệ`);
    }
  }
}

export type AuthBody = Partial<
  EmailRegisterDto & EmailLoginDto & GoogleLoginDto & ChangePasswordDto
>;
