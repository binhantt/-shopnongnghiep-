export interface CategoryQueryDto {
  q?: string;
  parentId?: string;
  isActive?: boolean;
  limit?: number;
  offset?: number;
}

export interface CreateCategoryDto {
  slug: string;
  name: string;
  parentId?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  attributes?: Record<string, unknown>;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;
