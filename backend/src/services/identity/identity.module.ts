import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { ChangePasswordHandler } from './commands/handlers/change-password.handler';
import { CreateRoleHandler } from './commands/handlers/create-role.handler';
import { DeleteUserHandler } from './commands/handlers/delete-user.handler';
import { LoginByEmailHandler } from './commands/handlers/login-by-email.handler';
import { LoginByGoogleHandler } from './commands/handlers/login-by-google.handler';
import { LogoutHandler } from './commands/handlers/logout.handler';
import { RefreshSessionHandler } from './commands/handlers/refresh-session.handler';
import { RegisterByEmailHandler } from './commands/handlers/register-by-email.handler';
import { UpdateUserStatusHandler } from './commands/handlers/update-user-status.handler';
import { UpdateUserProfileHandler } from './commands/handlers/update-user-profile.handler';
import { UpdateUserRolesHandler } from './commands/handlers/update-user-roles.handler';
import { AuthController } from './controllers/auth.controller';
import { UsersController } from './controllers/users.controller';
import { PasswordChangedHandler } from './events/handlers/password-changed.handler';
import { UserDeletedHandler } from './events/handlers/user-deleted.handler';
import { UserUpdatedHandler } from './events/handlers/user-updated.handler';
import { AbacGuard } from './guards/abac.guard';
import { GetUserProfileHandler } from './queries/handlers/get-user-profile.handler';
import { GetRolesHandler } from './queries/handlers/get-roles.handler';
import { GetPoliciesHandler } from './queries/handlers/get-policies.handler';
import { GetUsersHandler } from './queries/handlers/get-users.handler';
import { IDENTITY_REPOSITORY } from './repositories/identity-repository.port';
import { IdentityRepository } from './repositories/identity.repository';
import { AbacService } from './services/abac.service';
import { AuthCookieService } from './services/auth-cookie.service';
import { GoogleAuthService } from './services/google-auth.service';
import { IdentityService } from './services/identity.service';
import { PasswordService } from './services/password.service';
import { TokenService } from './services/token.service';

@Module({
  imports: [DatabaseModule],
  controllers: [AuthController, UsersController],
  providers: [
    AbacGuard,
    AbacService,
    AuthCookieService,
    ChangePasswordHandler,
    CreateRoleHandler,
    DeleteUserHandler,
    GetUserProfileHandler,
    GetRolesHandler,
    GetPoliciesHandler,
    GetUsersHandler,
    GoogleAuthService,
    IdentityService,
    LoginByEmailHandler,
    LoginByGoogleHandler,
    LogoutHandler,
    PasswordChangedHandler,
    PasswordService,
    RefreshSessionHandler,
    RegisterByEmailHandler,
    TokenService,
    UpdateUserProfileHandler,
    UpdateUserRolesHandler,
    UpdateUserStatusHandler,
    UserDeletedHandler,
    UserUpdatedHandler,
    { provide: IDENTITY_REPOSITORY, useClass: IdentityRepository },
  ],
  exports: [
    AbacGuard,
    AbacService,
    AuthCookieService,
    TokenService,
    IDENTITY_REPOSITORY,
  ],
})
export class IdentityModule {}
