import { Inject, Injectable } from '@nestjs/common';
import { CATEGORY_REPOSITORY } from '../../repositories/category-repository.port';
import type { CategoryRepositoryPort } from '../../repositories/category-repository.port';
import type { CategoryEntity } from '../../entities/category.entity';
import type { GetCategoriesQuery } from '../get-categories.query';

@Injectable()
export class GetCategoriesHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepositoryPort,
  ) {}

  execute(query: GetCategoriesQuery): Promise<CategoryEntity[]> {
    return this.repo.searchCategories(query.input);
  }
}
