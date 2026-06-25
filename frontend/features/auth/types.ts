export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  roleCodes: string[];
}

export interface AuthResponse {
  accessToken: string;
  fingerprint: string;
  user: AuthUser;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  fullName: string;
}

export interface GoogleLoginInput {
  idToken: string;
}
