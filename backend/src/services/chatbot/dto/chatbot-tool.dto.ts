export interface SearchProductsDto {
  q?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
}

export interface GetProductDetailsDto {
  productId: string;
}
