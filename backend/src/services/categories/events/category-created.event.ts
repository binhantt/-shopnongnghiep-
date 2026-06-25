import type { CategoryEntity } from '../entities/category.entity';

export class CategoryCreatedEvent {
  constructor(readonly category: CategoryEntity) {}
}
