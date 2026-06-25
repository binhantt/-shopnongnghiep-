export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment: string | null;
  imageUrl: string | null;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  userName?: string;
}

export interface ReviewStats {
  average: number;
  count: number;
}
