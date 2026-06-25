import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.provider';
import type { EmailRegisterDto } from '../dto/auth.dto';
import type { CreateRoleDto } from '../dto/role.dto';
import type { UserQueryDto } from '../dto/user-query.dto';
import type { UpdateUserProfileDto } from '../dto/user-profile.dto';
import type {
  GoogleUserInput,
  IdentityRepositoryPort,
  RefreshTokenInput,
  RefreshTokenRecord,
} from './identity-repository.port';
import type { AbacAction, AbacPolicy } from '../types/abac.types';
import type { RoleEntity } from '../entities/role.entity';
import type { SafeUserEntity, UserEntity } from '../entities/user.entity';

@Injectable()
export class IdentityRepository implements IdentityRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async getUserByEmail(email: string): Promise<UserEntity | null> {
    const sql = this.getUserSql('lower(email) = lower($1)');
    const { rows } = await this.db.query<UserRow>(sql, [email]);

    return rows[0] ? this.toUser(rows[0]) : null;
  }

  async getUserById(userId: string): Promise<UserEntity | null> {
    const sql = this.getUserSql('id = $1');
    const { rows } = await this.db.query<UserRow>(sql, [userId]);

    return rows[0] ? this.toUser(rows[0]) : null;
  }

  async getUserByGoogleId(googleId: string): Promise<UserEntity | null> {
    const sql = this.getUserSql('provider_user_id = $1');
    const { rows } = await this.db.query<UserRow>(sql, [googleId]);

    return rows[0] ? this.toUser(rows[0]) : null;
  }

  async createEmailUser(
    input: EmailRegisterDto,
    hash: string,
  ): Promise<UserEntity> {
    const sql = this.getCreateEmailUserSql();
    const { rows } = await this.db.query<UserRow>(sql, [
      input.email,
      input.fullName,
      hash,
    ]);

    return this.toUser(rows[0]);
  }

  async createGoogleUser(input: GoogleUserInput): Promise<UserEntity> {
    const sql = this.getCreateGoogleUserSql();
    const values = [
      input.email,
      input.fullName,
      input.passwordHash ?? null,
      input.googleId,
      input.attributes,
    ];
    const { rows } = await this.db.query<UserRow>(sql, values);

    return this.toUser(rows[0]);
  }

  async setUserGoogleProvider(userId: string, googleId: string): Promise<void> {
    const sql =
      'update users set provider = $2, provider_user_id = $3 where id = $1';

    await this.db.query(sql, [userId, 'google', googleId]);
  }

  async setUserPassword(userId: string, passwordHash: string): Promise<void> {
    const sql =
      "update users set password_hash = $2, provider = 'email', updated_at = now() where id = $1 and deleted_at is null";

    await this.db.query(sql, [userId, passwordHash]);
  }

  async getRoleCodes(userId: string): Promise<string[]> {
    const sql = this.getRoleCodeSql();
    const { rows } = await this.db.query<{ code: string }>(sql, [userId]);

    return rows.map((row) => row.code);
  }

  async getRoles(): Promise<RoleEntity[]> {
    const sql = `select id,code,name,attributes,created_at
      from roles where deleted_at is null order by created_at asc`;
    const { rows } = await this.db.query<RoleRow>(sql);

    return rows.map((row) => this.toRole(row));
  }

  async createRole(input: CreateRoleDto): Promise<RoleEntity> {
    const client = await this.db.connect();

    try {
      await client.query('begin');
      const { rows } = await client.query<RoleRow>(
        `insert into roles(code,name,attributes)
          values ($1,$2,$3::jsonb)
          on conflict (code) do update set name = excluded.name
          returning id,code,name,attributes,created_at`,
        [
          input.code,
          input.name,
          JSON.stringify({ inheritsRoleCode: input.inheritsRoleCode ?? null }),
        ],
      );

      const roleId = rows[0].id;

      if (input.inheritsRoleCode) {
        await client.query(
          `insert into role_policies(role_id, policy_id)
            select $1, rp.policy_id
            from role_policies rp join roles source_role on source_role.id = rp.role_id
            where source_role.code = $2 and source_role.deleted_at is null
            on conflict do nothing`,
          [roleId, input.inheritsRoleCode],
        );
      } else if (input.policyIds?.length) {
        const values = input.policyIds.map((_, i) => `($1, $${i + 2})`).join(', ');
        await client.query(
          `insert into role_policies(role_id, policy_id) values ${values} on conflict do nothing`,
          [roleId, ...input.policyIds],
        );
      }

      await client.query('commit');
      return this.toRole(rows[0]);
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPoliciesList(): Promise<AbacPolicy[]> {
    const sql = `select id, code, effect, action, resource, condition
      from abac_policies where deleted_at is null order by resource, action`;
    const { rows } = await this.db.query<PolicyRow>(sql);

    return rows.map((row) => ({
      id: row.id,
      code: row.code,
      effect: row.effect as 'allow' | 'deny',
      action: row.action as AbacAction | '*',
      resource: row.resource,
      condition: row.condition ?? {},
    }));
  }

  async setUserRoles(
    userId: string,
    roleIds: string[],
  ): Promise<SafeUserEntity | null> {
    const client = await this.db.connect();

    try {
      await client.query('begin');
      const user = await client.query<{ id: string }>(
        'select id from users where id = $1 and deleted_at is null',
        [userId],
      );

      if (!user.rowCount) {
        await client.query('rollback');
        return null;
      }

      await client.query('delete from user_roles where user_id = $1', [userId]);

      if (roleIds.length) {
        await client.query(
          `insert into user_roles(user_id, role_id)
            select $1, id from roles
            where id = any($2) and deleted_at is null
            on conflict do nothing`,
          [userId, roleIds],
        );
      }

      await client.query('commit');
      return this.getSafeUserById(userId);
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPolicies(roleCodes: string[]): Promise<AbacPolicy[]> {
    const sql = this.getPolicySql();
    const { rows } = await this.db.query<PolicyRow>(sql, [roleCodes]);

    return rows.map((row) => this.toPolicy(row));
  }

  async createRefreshToken(input: RefreshTokenInput): Promise<void> {
    const sql = this.getCreateRefreshTokenSql();
    const values = [
      input.userId,
      input.tokenHash,
      input.fingerprintHash,
      input.expiresAt,
    ];

    await this.db.query(sql, values);
  }

  async getRefreshToken(hash: string): Promise<RefreshTokenRecord | null> {
    const sql = this.getRefreshTokenSql();
    const { rows } = await this.db.query<RefreshTokenRow>(sql, [hash]);

    return rows[0] ? this.toRefreshToken(rows[0]) : null;
  }

  async setRevokedRefreshToken(tokenId: string): Promise<void> {
    const sql = 'update refresh_tokens set revoked_at = now() where id = $1';

    await this.db.query(sql, [tokenId]);
  }

  async isUserAllowed(userId: string): Promise<boolean> {
    const sql =
      'select 1 from users where id = $1 and is_active = true and banned_at is null and deleted_at is null';
    const result = await this.db.query(sql, [userId]);

    return result.rowCount === 1;
  }

  async searchUsers(input: UserQueryDto): Promise<SafeUserEntity[]> {
    const { sql, values } = this.getSearchUsersSql(input);
    const { rows } = await this.db.query<SafeUserRow>(sql, values);

    return rows.map((row) => this.toSafeUser(row));
  }

  async getSafeUserById(userId: string): Promise<SafeUserEntity | null> {
    const sql = `${this.getSafeUserSelectSql()}
      where u.id = $1 and u.deleted_at is null
      group by u.id,u.email,u.full_name,u.provider,u.attributes,u.is_active`;
    const { rows } = await this.db.query<SafeUserRow>(sql, [userId]);

    return rows[0] ? this.toSafeUser(rows[0]) : null;
  }

  async updateUserProfile(
    userId: string,
    input: UpdateUserProfileDto,
  ): Promise<SafeUserEntity> {
    const sql = this.getUpdateProfileSql();
    const values = this.getProfileValues(userId, input);
    const { rows } = await this.db.query<SafeUserRow>(sql, values);

    return this.toSafeUser(rows[0]);
  }

  async updateUserStatus(
    userId: string,
    isActive: boolean,
  ): Promise<SafeUserEntity | null> {
    const sql = `update users set is_active = $2, updated_at = now()
      where id = $1 and deleted_at is null
      returning id,email,full_name,provider,attributes,is_active`;
    const { rows } = await this.db.query<SafeUserRow>(sql, [userId, isActive]);

    return rows[0] ? this.toSafeUser(rows[0]) : null;
  }

  async setDeletedUser(userId: string): Promise<void> {
    const sql =
      'update users set deleted_at = now(), is_active = false where id = $1';

    await this.db.query(sql, [userId]);
  }

  private getUserSql(where: string): string {
    return `select ${this.getUserColumns()} from users where ${where} and deleted_at is null`;
  }

  private getUserColumns(): string {
    return 'id,email,full_name,password_hash,provider,provider_user_id,attributes,is_active,banned_at,created_at,updated_at';
  }

  private getCreateEmailUserSql(): string {
    return `with new_user as (
      insert into users(email,full_name,password_hash,provider)
      values ($1,$2,$3,'email') returning ${this.getUserColumns()}
    ), customer_role as (
      select id from roles where code = 'customer'
    ), assigned as (
      insert into user_roles(user_id, role_id)
      select new_user.id, customer_role.id from new_user, customer_role
    ) select * from new_user`;
  }

  private getCreateGoogleUserSql(): string {
    return `with new_user as (
      insert into users(email,full_name,password_hash,provider,provider_user_id,attributes)
      values ($1,$2,$3,'google',$4,$5) returning ${this.getUserColumns()}
    ), customer_role as (
      select id from roles where code = 'customer'
    ), assigned as (
      insert into user_roles(user_id, role_id)
      select new_user.id, customer_role.id from new_user, customer_role
    ) select * from new_user`;
  }

  private getRoleCodeSql(): string {
    return `select r.code from user_roles ur join roles r on r.id = ur.role_id
      where ur.user_id = $1 and r.deleted_at is null`;
  }

  private getPolicySql(): string {
    return `select p.id,p.effect,p.action,p.resource,p.condition from abac_policies p
      join role_policies rp on rp.policy_id = p.id join roles r on r.id = rp.role_id
      where r.code = any($1) and p.deleted_at is null`;
  }

  private getCreateRefreshTokenSql(): string {
    return `insert into refresh_tokens(user_id, token_hash, fingerprint_hash, expires_at)
      values ($1, $2, $3, $4)`;
  }

  private getRefreshTokenSql(): string {
    return `select id,user_id,token_hash,fingerprint_hash,expires_at,revoked_at,banned_at
      from refresh_tokens where token_hash = $1`;
  }

  private getSearchUsersSql(input: UserQueryDto): QueryData {
    const values: unknown[] = [];
    const where = ['u.deleted_at is null'];

    this.setSearchWhere(input, values, where);
    this.setRoleWhere(input, values, where);

    return {
      sql: this.getSearchSql(where, values.length),
      values: [...values, input.limit ?? 20, input.offset ?? 0],
    };
  }

  private setSearchWhere(
    input: UserQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.q) {
      return;
    }

    values.push(`%${input.q}%`);
    where.push(
      `(u.email ilike $${values.length} or u.full_name ilike $${values.length})`,
    );
  }

  private setRoleWhere(
    input: UserQueryDto,
    values: unknown[],
    where: string[],
  ): void {
    if (!input.roleIds?.length) {
      return;
    }

    values.push(input.roleIds);
    where.push(`ur.role_id = any($${values.length})`);
  }

  private getSearchSql(where: string[], valueCount: number): string {
    return `${this.getSafeUserSelectSql()}
      where ${where.join(' and ')}
      group by u.id,u.email,u.full_name,u.provider,u.attributes,u.is_active,u.created_at
      order by u.created_at desc limit $${valueCount + 1} offset $${valueCount + 2}`;
  }

  private getSafeUserSelectSql(): string {
    return `select u.id,u.email,u.full_name,u.provider,u.attributes,u.is_active,
      coalesce(
        jsonb_agg(
          distinct jsonb_build_object(
            'id', r.id,
            'code', r.code,
            'name', r.name,
            'attributes', r.attributes,
            'createdAt', r.created_at
          )
        ) filter (where r.id is not null),
        '[]'::jsonb
      ) as roles
      from users u left join user_roles ur on ur.user_id = u.id
      left join roles r on r.id = ur.role_id and r.deleted_at is null`;
  }

  private getUpdateProfileSql(): string {
    return `update users set email = coalesce($2, email), full_name = coalesce($3, full_name),
      attributes = attributes || $4::jsonb, updated_at = now()
      where id = $1 and deleted_at is null returning id,email,full_name,provider,attributes,is_active`;
  }

  private getProfileValues(
    userId: string,
    input: UpdateUserProfileDto,
  ): unknown[] {
    return [
      userId,
      input.email,
      input.fullName,
      JSON.stringify(this.getProfileAttributes(input)),
    ];
  }

  private getProfileAttributes(
    input: UpdateUserProfileDto,
  ): Record<string, unknown> {
    return {
      phone: input.phone,
      address: input.address,
      shippingAddress: input.shippingAddress,
      ward: input.ward,
      district: input.district,
      province: input.province,
    };
  }

  private toUser(row: UserRow): UserEntity {
    return {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      passwordHash: row.password_hash,
      provider: row.provider,
      providerUserId: row.provider_user_id,
      attributes: row.attributes ?? {},
      isActive: row.is_active,
      bannedAt: row.banned_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private toSafeUser(row: SafeUserRow): SafeUserEntity {
    return {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      provider: row.provider,
      attributes: row.attributes ?? {},
      isActive: row.is_active,
      roles: (row.roles ?? []).map((role) => ({
        id: role.id,
        code: role.code,
        name: role.name,
        attributes: role.attributes ?? {},
        createdAt: new Date(role.createdAt),
      })),
    };
  }

  private toRole(row: RoleRow): RoleEntity {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      attributes: row.attributes ?? {},
      createdAt: row.created_at,
    };
  }

  private toPolicy(row: PolicyRow): AbacPolicy {
    return {
      id: row.id,
      effect: row.effect,
      action: row.action,
      resource: row.resource,
      condition: row.condition ?? {},
    };
  }

  private toRefreshToken(row: RefreshTokenRow): RefreshTokenRecord {
    return {
      id: row.id,
      userId: row.user_id,
      tokenHash: row.token_hash,
      fingerprintHash: row.fingerprint_hash,
      expiresAt: row.expires_at,
      revokedAt: row.revoked_at,
      bannedAt: row.banned_at,
    };
  }
}

interface QueryData {
  sql: string;
  values: unknown[];
}

interface SafeUserRow {
  id: string;
  email: string;
  full_name: string;
  provider: 'email' | 'google';
  attributes: Record<string, unknown>;
  is_active: boolean;
  roles?: Array<{
    id: string;
    code: string;
    name: string;
    attributes: Record<string, unknown>;
    createdAt: string;
  }>;
}

interface UserRow extends SafeUserRow {
  password_hash: string | null;
  provider_user_id: string | null;
  banned_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface PolicyRow {
  id: string;
  code: string;
  effect: 'allow' | 'deny';
  action: AbacPolicy['action'];
  resource: string;
  condition: Record<string, unknown>;
}

interface RefreshTokenRow {
  id: string;
  user_id: string;
  token_hash: string;
  fingerprint_hash: string;
  expires_at: Date;
  revoked_at: Date | null;
  banned_at: Date | null;
}

interface RoleRow {
  id: string;
  code: string;
  name: string;
  attributes: Record<string, unknown>;
  created_at: Date;
}
