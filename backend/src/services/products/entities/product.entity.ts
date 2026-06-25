export interface ProductEntity {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  categoryId: string | null;
  price: string;
  stockQuantity: number;
  origin: string | null;
  status: string;
  attributes: Record<string, unknown>;
  averageRating?: number;
  reviewCount?: number;
  detail?: ProductDetailEntity | null;
  images?: ProductImageEntity[];
}

export interface ProductDetailEntity {
  description: string | null;
  usageGuide: string | null;
  warrantyPolicy: string | null;
  specification: Record<string, unknown>;
}

export interface ProductImageEntity {
  id: string;
  imageUrl: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}
