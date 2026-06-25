export interface EmailRegisterDto {
  email: string;
  password: string;
  fullName: string;
}

export interface EmailLoginDto {
  email: string;
  password: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface GoogleLoginDto {
  idToken: string;
}

export interface AuthSessionDto {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    roleCodes: string[];
  };
}

export interface AuthResponseDto extends Omit<AuthSessionDto, 'refreshToken'> {
  fingerprint: string;
}
