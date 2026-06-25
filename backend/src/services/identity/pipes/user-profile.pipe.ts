import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { UpdateUserProfileDto } from '../dto/user-profile.dto';

@Injectable()
export class UserProfilePipe implements PipeTransform {
  transform(value: UpdateUserProfileDto): UpdateUserProfileDto {
    this.assertObject(value);
    this.assertEmail(value.email);

    return this.getProfile(value);
  }

  private assertObject(value: UpdateUserProfileDto): void {
    if (!value || typeof value !== 'object') {
      throw new BadRequestException('Thông tin người dùng không hợp lệ');
    }
  }

  private assertEmail(value?: string): void {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (value !== undefined && !pattern.test(value)) {
      throw new BadRequestException('Email không hợp lệ');
    }
  }

  private getProfile(value: UpdateUserProfileDto): UpdateUserProfileDto {
    return {
      email: this.getText(value.email),
      fullName: this.getText(value.fullName),
      phone: this.getText(value.phone),
      address: this.getText(value.address),
      shippingAddress: this.getText(value.shippingAddress),
      ward: this.getText(value.ward),
      district: this.getText(value.district),
      province: this.getText(value.province),
    };
  }

  private getText(value?: string): string | undefined {
    return value === undefined ? undefined : value.trim();
  }
}
