import type { CategoryEntity } from '../entities/category.entity';

export class CategoryUpdatedEvent {
  constructor(readonly category: CategoryEntity) {}
}
