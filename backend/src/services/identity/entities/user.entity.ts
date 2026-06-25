import { AuthProvider } from '../types/auth-provider';
import type { RoleEntity } from './role.entity';

export interface UserEntity {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string | null;
  provider: AuthProvider;
  providerUserId: string | null;
  attributes: Record<string, unknown>;
  isActive: boolean;
  bannedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SafeUserEntity {
  id: string;
  email: string;
  fullName: string;
  provider: AuthProvider;
  attributes: Record<string, unknown>;
  isActive: boolean;
  roles: RoleEntity[];
}
