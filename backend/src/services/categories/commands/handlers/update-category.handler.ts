import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CategoryUpdatedEvent } from '../../events/category-updated.event';
import { CategoryUpdatedHandler } from '../../events/handlers/category-updated.handler';
import { CATEGORY_REPOSITORY } from '../../repositories/category-repository.port';
import type { CategoryRepositoryPort } from '../../repositories/category-repository.port';
import type { CategoryEntity } from '../../entities/category.entity';
import type { UpdateCategoryCommand } from '../update-category.command';

@Injectable()
export class UpdateCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepositoryPort,
    private readonly categoryUpdated: CategoryUpdatedHandler,
  ) {}

  async execute(command: UpdateCategoryCommand): Promise<CategoryEntity> {
    const category = await this.repo.updateCategory(command.id, command.input);

    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }

    this.categoryUpdated.handle(new CategoryUpdatedEvent(category));

    return category;
  }
}
