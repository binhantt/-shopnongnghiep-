import { Inject, Injectable } from '@nestjs/common';
import { CategoryDeletedEvent } from '../../events/category-deleted.event';
import { CategoryDeletedHandler } from '../../events/handlers/category-deleted.handler';
import { CATEGORY_REPOSITORY } from '../../repositories/category-repository.port';
import type { CategoryRepositoryPort } from '../../repositories/category-repository.port';
import type { DeleteCategoryCommand } from '../delete-category.command';

@Injectable()
export class DeleteCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepositoryPort,
    private readonly categoryDeleted: CategoryDeletedHandler,
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<void> {
    await this.repo.setDeletedCategory(command.id);
    this.categoryDeleted.handle(new CategoryDeletedEvent(command.id));
  }
}
