import type { CategoryQueryDto } from '../dto/category.dto';

export class GetCategoriesQuery {
  constructor(readonly input: CategoryQueryDto) {}
}
