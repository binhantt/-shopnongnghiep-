import type {
  CategoryRow,
  ProductDetailRow,
  ProductImageRow,
  ProductSearchRow,
} from '../entities/chatbot-tool.entity';

export const CHATBOT_TOOL_REPOSITORY = Symbol('CHATBOT_TOOL_REPOSITORY');

export interface ChatbotToolRepositoryPort {
  searchProducts(input: {
    q?: string;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    limit: number;
  }): Promise<ProductSearchRow[]>;

  getProductDetails(productId: string): Promise<ProductDetailRow | null>;

  getProductImages(productId: string): Promise<ProductImageRow[]>;

  getActiveCategories(): Promise<CategoryRow[]>;

  getStoreSummary(): Promise<{
    totalProducts: number;
    activeProducts: number;
    totalCategories: number;
    recentProducts: { id: string; name: string; price: string; category: string; imageUrl: string }[];
    categoryNames: string[];
  }>;
}
