import { Inject, Injectable } from '@nestjs/common';
import { CategoryCreatedEvent } from '../../events/category-created.event';
import { CategoryCreatedHandler } from '../../events/handlers/category-created.handler';
import { CATEGORY_REPOSITORY } from '../../repositories/category-repository.port';
import type { CategoryRepositoryPort } from '../../repositories/category-repository.port';
import type { CategoryEntity } from '../../entities/category.entity';
import type { CreateCategoryCommand } from '../create-category.command';

@Injectable()
export class CreateCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepositoryPort,
    private readonly categoryCreated: CategoryCreatedHandler,
  ) {}

  async execute(command: CreateCategoryCommand): Promise<CategoryEntity> {
    const category = await this.repo.createCategory(command.input);

    this.categoryCreated.handle(new CategoryCreatedEvent(category));

    return category;
  }
}
