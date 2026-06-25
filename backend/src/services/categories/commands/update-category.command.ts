import type { UpdateCategoryDto } from '../dto/category.dto';

export class UpdateCategoryCommand {
  constructor(
    readonly id: string,
    readonly input: UpdateCategoryDto,
  ) {}
}
