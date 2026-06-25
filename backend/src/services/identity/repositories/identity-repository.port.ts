import { EmailRegisterDto } from '../dto/auth.dto';
import { UserQueryDto } from '../dto/user-query.dto';
import type { AbacPolicy } from '../types/abac.types';
import type { CreateRoleDto } from '../dto/role.dto';
import { UpdateUserProfileDto } from '../dto/user-profile.dto';
import type { RoleEntity } from '../entities/role.entity';
import { SafeUserEntity, UserEntity } from '../entities/user.entity';

export const IDENTITY_REPOSITORY = Symbol('IDENTITY_REPOSITORY');

export interface IdentityRepositoryPort {
  getUserByEmail(email: string): Promise<UserEntity | null>;
  getUserById(userId: string): Promise<UserEntity | null>;
  getUserByGoogleId(googleId: string): Promise<UserEntity | null>;
  createEmailUser(input: EmailRegisterDto, hash: string): Promise<UserEntity>;
  createGoogleUser(input: GoogleUserInput): Promise<UserEntity>;
  setUserGoogleProvider(userId: string, googleId: string): Promise<void>;
  setUserPassword(userId: string, passwordHash: string): Promise<void>;
  getRoleCodes(userId: string): Promise<string[]>;
  getRoles(): Promise<RoleEntity[]>;
  createRole(input: CreateRoleDto): Promise<RoleEntity>;
  getPoliciesList(): Promise<AbacPolicy[]>;
  setUserRoles(
    userId: string,
    roleIds: string[],
  ): Promise<SafeUserEntity | null>;
  getPolicies(roleCodes: string[]): Promise<AbacPolicy[]>;
  createRefreshToken(input: RefreshTokenInput): Promise<void>;
  getRefreshToken(hash: string): Promise<RefreshTokenRecord | null>;
  setRevokedRefreshToken(tokenId: string): Promise<void>;
  isUserAllowed(userId: string): Promise<boolean>;
  getSafeUserById(userId: string): Promise<SafeUserEntity | null>;
  searchUsers(input: UserQueryDto): Promise<SafeUserEntity[]>;
  updateUserProfile(
    userId: string,
    input: UpdateUserProfileDto,
  ): Promise<SafeUserEntity>;
  updateUserStatus(
    userId: string,
    isActive: boolean,
  ): Promise<SafeUserEntity | null>;
  setDeletedUser(userId: string): Promise<void>;
}

export interface GoogleUserInput {
  email: string;
  fullName: string;
  googleId: string;
  passwordHash?: string;
  attributes: Record<string, unknown>;
}

export interface RefreshTokenInput {
  userId: string;
  tokenHash: string;
  fingerprintHash: string;
  expiresAt: Date;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  fingerprintHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  bannedAt: Date | null;
}
