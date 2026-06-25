import type {
  CategoryQueryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../dto/category.dto';
import type { CategoryEntity } from '../entities/category.entity';

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');

export interface CategoryRepositoryPort {
  searchCategories(input: CategoryQueryDto): Promise<CategoryEntity[]>;
  getCategoryById(id: string): Promise<CategoryEntity | null>;
  createCategory(input: CreateCategoryDto): Promise<CategoryEntity>;
  updateCategory(
    id: string,
    input: UpdateCategoryDto,
  ): Promise<CategoryEntity | null>;
  setDeletedCategory(id: string): Promise<void>;
}
