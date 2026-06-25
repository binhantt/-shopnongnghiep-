import {
  BadRequestException,
  Controller,
  Delete,
  Body,
  Get,
  Param,
  Patch,
  Post,
  ParseUUIDPipe,
  Req,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import type { UserQueryDto } from '../dto/user-query.dto';
import type { ChangePasswordDto } from '../dto/auth.dto';
import type { CreateRoleDto, UpdateUserRolesDto } from '../dto/role.dto';
import type { UpdateUserProfileDto } from '../dto/user-profile.dto';
import { ChangePasswordCommand } from '../commands/change-password.command';
import { ChangePasswordHandler } from '../commands/handlers/change-password.handler';
import { CreateRoleCommand } from '../commands/create-role.command';
import { CreateRoleHandler } from '../commands/handlers/create-role.handler';
import { DeleteUserHandler } from '../commands/handlers/delete-user.handler';
import { UpdateUserStatusHandler } from '../commands/handlers/update-user-status.handler';
import { UpdateUserProfileHandler } from '../commands/handlers/update-user-profile.handler';
import { UpdateUserRolesHandler } from '../commands/handlers/update-user-roles.handler';
import { DeleteUserCommand } from '../commands/delete-user.command';
import { UpdateUserRolesCommand } from '../commands/update-user-roles.command';
import { UpdateUserStatusCommand } from '../commands/update-user-status.command';
import { UpdateUserProfileCommand } from '../commands/update-user-profile.command';
import type { RoleEntity } from '../entities/role.entity';
import type { SafeUserEntity } from '../entities/user.entity';
import { Abac } from '../guards/abac.decorator';
import { AbacGuard } from '../guards/abac.guard';
import { UserProfilePipe } from '../pipes/user-profile.pipe';
import { ChangePasswordPipe } from '../pipes/auth-body.pipe';
import { UserQueryPipe } from '../pipes/user-query.pipe';
import { GetUserProfileHandler } from '../queries/handlers/get-user-profile.handler';
import { GetPoliciesHandler } from '../queries/handlers/get-policies.handler';
import { GetRolesHandler } from '../queries/handlers/get-roles.handler';
import { GetUsersHandler } from '../queries/handlers/get-users.handler';
import { GetUserProfileQuery } from '../queries/get-user-profile.query';
import { GetRolesQuery } from '../queries/get-roles.query';
import { GetUsersQuery } from '../queries/get-users.query';
import { AuthCookieService } from '../services/auth-cookie.service';

@UseGuards(AbacGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly changePasswordHandler: ChangePasswordHandler,
    private readonly createRoleHandler: CreateRoleHandler,
    private readonly cookies: AuthCookieService,
    private readonly deleteUserHandler: DeleteUserHandler,
    private readonly getUserProfileHandler: GetUserProfileHandler,
    private readonly getRolesHandler: GetRolesHandler,
    private readonly getPoliciesHandler: GetPoliciesHandler,
    private readonly getUsersHandler: GetUsersHandler,
    private readonly updateUserProfileHandler: UpdateUserProfileHandler,
    private readonly updateUserRolesHandler: UpdateUserRolesHandler,
    private readonly updateUserStatusHandler: UpdateUserStatusHandler,
  ) {}

  @Get()
  @Abac('search', 'users')
  searchUsers(
    @Query(UserQueryPipe) query: UserQueryDto,
  ): Promise<SafeUserEntity[]> {
    return this.getUsersHandler.execute(new GetUsersQuery(query));
  }

  @Get('me')
  @Abac('read', 'user_profile')
  getMyProfile(@Req() request: Request): Promise<SafeUserEntity> {
    return this.getUserProfileHandler.execute(
      new GetUserProfileQuery(this.cookies.getUserId(request)),
    );
  }

  @Get('roles')
  @Abac('search', 'users')
  getRoles(): Promise<RoleEntity[]> {
    return this.getRolesHandler.execute(new GetRolesQuery());
  }

  @Get('policies')
  @Abac('search', 'users')
  getPolicies(): Promise<import('../types/abac.types').AbacPolicy[]> {
    return this.getPoliciesHandler.execute();
  }

  @Post('roles')
  @Abac('create', 'users')
  createRole(@Body() body: CreateRoleDto): Promise<RoleEntity> {
    const input = getCreateRoleInput(body);

    return this.createRoleHandler.execute(new CreateRoleCommand(input));
  }

  @Patch('me/profile')
  @Abac('update', 'user_profile')
  updateMyProfile(
    @Req() request: Request,
    @Body(UserProfilePipe) body: UpdateUserProfileDto,
  ): Promise<SafeUserEntity> {
    return this.updateUserProfileHandler.execute(
      new UpdateUserProfileCommand(this.cookies.getUserId(request), body),
    );
  }

  @Patch('me/password')
  @Abac('update', 'user_profile')
  async changeMyPassword(
    @Req() request: Request,
    @Body(ChangePasswordPipe) body: ChangePasswordDto,
  ): Promise<{ ok: true }> {
    await this.changePasswordHandler.execute(
      new ChangePasswordCommand(this.cookies.getUserId(request), body),
    );

    return { ok: true };
  }

  @Patch(':id/profile')
  @Abac('update', 'users')
  updateUserProfile(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(UserProfilePipe) body: UpdateUserProfileDto,
  ): Promise<SafeUserEntity> {
    return this.updateUserProfileHandler.execute(
      new UpdateUserProfileCommand(id, body),
    );
  }

  @Patch(':id/status')
  @Abac('update', 'users')
  updateUserStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateUserStatusBody,
  ): Promise<SafeUserEntity> {
    if (typeof body.isActive !== 'boolean') {
      throw new BadRequestException('isActive phai la boolean');
    }

    return this.updateUserStatusHandler.execute(
      new UpdateUserStatusCommand(id, body.isActive),
    );
  }

  @Patch(':id/roles')
  @Abac('update', 'users')
  updateUserRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateUserRolesDto,
  ): Promise<SafeUserEntity> {
    if (!Array.isArray(body.roleIds)) {
      throw new BadRequestException('roleIds phai la mang');
    }

    return this.updateUserRolesHandler.execute(
      new UpdateUserRolesCommand(id, body.roleIds),
    );
  }

  @Delete(':id')
  @Abac('delete', 'users')
  async setDeletedUser(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.deleteUserHandler.execute(new DeleteUserCommand(id));

    return { ok: true };
  }
}

function getCleanRoleCode(value: string | undefined): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function assertRoleName(value: string | undefined): string {
  const name = String(value ?? '').trim();

  if (!name) {
    throw new BadRequestException('Tên chức vụ không được để trống');
  }

  return name;
}

function assertRoleCode(value: string | undefined): string {
  const code = getCleanRoleCode(value);

  if (!code) {
    throw new BadRequestException('Mã chức vụ không được để trống');
  }

  return code;
}

function getCreateRoleInput(input: CreateRoleDto): CreateRoleDto {
  return {
    code: assertRoleCode(input.code),
    inheritsRoleCode: input.inheritsRoleCode
      ? assertRoleCode(input.inheritsRoleCode)
      : undefined,
    name: assertRoleName(input.name),
  };
}

interface UpdateUserStatusBody {
  isActive?: boolean;
}
