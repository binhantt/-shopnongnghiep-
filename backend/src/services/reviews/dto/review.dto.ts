export interface CreateReviewDto {
  productId: string;
  rating: number;
  comment?: string | null;
  imageUrl?: string | null;
}

export interface ReviewQueryDto {
  productId: string;
  limit?: number;
  offset?: number;
}
