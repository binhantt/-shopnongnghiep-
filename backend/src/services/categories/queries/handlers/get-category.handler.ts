import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CATEGORY_REPOSITORY } from '../../repositories/category-repository.port';
import type { CategoryRepositoryPort } from '../../repositories/category-repository.port';
import type { CategoryEntity } from '../../entities/category.entity';
import type { GetCategoryQuery } from '../get-category.query';

@Injectable()
export class GetCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly repo: CategoryRepositoryPort,
  ) {}

  async execute(query: GetCategoryQuery): Promise<CategoryEntity> {
    const category = await this.repo.getCategoryById(query.id);

    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }

    return category;
  }
}
