export interface ProductImage {
  id: string;
  imageUrl: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductDetail {
  description: string | null;
  usageGuide: string | null;
  warrantyPolicy: string | null;
  specification: Record<string, unknown>;
}

export interface Product {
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
  detail?: ProductDetail | null;
  images?: ProductImage[];
}
