import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { IdentityModule } from '../identity/identity.module';
import { SagasModule } from '../sagas/sagas.module';
import { CreateCategoryHandler } from './commands/handlers/create-category.handler';
import { DeleteCategoryHandler } from './commands/handlers/delete-category.handler';
import { UpdateCategoryHandler } from './commands/handlers/update-category.handler';
import { CategoriesController } from './controllers/categories.controller';
import { CategoryCreatedHandler } from './events/handlers/category-created.handler';
import { CategoryDeletedHandler } from './events/handlers/category-deleted.handler';
import { CategoryUpdatedHandler } from './events/handlers/category-updated.handler';
import { GetCategoriesHandler } from './queries/handlers/get-categories.handler';
import { GetCategoryHandler } from './queries/handlers/get-category.handler';
import { CATEGORY_REPOSITORY } from './repositories/category-repository.port';
import { CategoryRepository } from './repositories/category.repository';
import { CategoryImageUploadService } from './services/category-image-upload.service';

@Module({
  imports: [DatabaseModule, IdentityModule, SagasModule],
  controllers: [CategoriesController],
  providers: [
    CategoryCreatedHandler,
    CategoryDeletedHandler,
    CategoryImageUploadService,
    CategoryUpdatedHandler,
    CreateCategoryHandler,
    DeleteCategoryHandler,
    GetCategoriesHandler,
    GetCategoryHandler,
    UpdateCategoryHandler,
    { provide: CATEGORY_REPOSITORY, useClass: CategoryRepository },
  ],
})
export class CategoriesModule {}
