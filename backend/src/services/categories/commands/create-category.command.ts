import type { CreateCategoryDto } from '../dto/category.dto';

export class CreateCategoryCommand {
  constructor(readonly input: CreateCategoryDto) {}
}
