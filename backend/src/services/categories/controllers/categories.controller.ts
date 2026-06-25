import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Abac } from '../../identity/guards/abac.decorator';
import { AbacGuard } from '../../identity/guards/abac.guard';
import type {
  CategoryQueryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../dto/category.dto';
import {
  CreateCategoryPipe,
  UpdateCategoryPipe,
} from '../pipes/category-body.pipe';
import { CategoryQueryPipe } from '../pipes/category-query.pipe';
import { CreateCategoryCommand } from '../commands/create-category.command';
import { DeleteCategoryCommand } from '../commands/delete-category.command';
import { CreateCategoryHandler } from '../commands/handlers/create-category.handler';
import { DeleteCategoryHandler } from '../commands/handlers/delete-category.handler';
import { UpdateCategoryHandler } from '../commands/handlers/update-category.handler';
import { UpdateCategoryCommand } from '../commands/update-category.command';
import { GetCategoriesHandler } from '../queries/handlers/get-categories.handler';
import { GetCategoryHandler } from '../queries/handlers/get-category.handler';
import { GetCategoriesQuery } from '../queries/get-categories.query';
import { GetCategoryQuery } from '../queries/get-category.query';
import { CategoryImageUploadService } from '../services/category-image-upload.service';
import type { CategoryEntity } from '../entities/category.entity';
import type { UploadedCategoryFile } from '../types/uploaded-category-file';

@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly createCategoryHandler: CreateCategoryHandler,
    private readonly deleteCategoryHandler: DeleteCategoryHandler,
    private readonly getCategoriesHandler: GetCategoriesHandler,
    private readonly getCategoryHandler: GetCategoryHandler,
    private readonly updateCategoryHandler: UpdateCategoryHandler,
    private readonly upload: CategoryImageUploadService,
  ) {}

  @Get()
  searchCategories(
    @Query(CategoryQueryPipe) query: CategoryQueryDto,
  ): Promise<CategoryEntity[]> {
    return this.getCategoriesHandler.execute(new GetCategoriesQuery(query));
  }

  @Get(':id')
  getCategory(@Param('id', ParseUUIDPipe) id: string): Promise<CategoryEntity> {
    return this.getCategoryHandler.execute(new GetCategoryQuery(id));
  }

  @Post()
  @UseGuards(AbacGuard)
  @Abac('create', 'categories')
  createCategory(
    @Body(CreateCategoryPipe) body: CreateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.createCategoryHandler.execute(new CreateCategoryCommand(body));
  }

  @Patch(':id')
  @UseGuards(AbacGuard)
  @Abac('update', 'categories')
  updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(UpdateCategoryPipe) body: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.updateCategoryHandler.execute(
      new UpdateCategoryCommand(id, body),
    );
  }

  @Post(':id/image')
  @UseGuards(AbacGuard)
  @Abac('update', 'categories')
  @UseInterceptors(FileInterceptor('image', { dest: 'uploads/categories' }))
  uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: UploadedCategoryFile,
  ): Promise<CategoryEntity> {
    return this.updateCategoryHandler.execute(
      new UpdateCategoryCommand(id, {
        imageUrl: this.upload.getImageUrl(file),
      }),
    );
  }

  @Delete(':id')
  @UseGuards(AbacGuard)
  @Abac('delete', 'categories')
  async setDeletedCategory(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ ok: true }> {
    await this.deleteCategoryHandler.execute(new DeleteCategoryCommand(id));

    return { ok: true };
  }
}
