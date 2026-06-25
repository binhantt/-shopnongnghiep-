import { Inject, Injectable, Logger } from '@nestjs/common';
import type { OpenAiTool, GeminiTool } from './entities/chatbot-tool.entity';
import { CHATBOT_TOOL_REPOSITORY } from './repositories/chatbot-tool-repository.port';
import type { ChatbotToolRepositoryPort } from './repositories/chatbot-tool-repository.port';

@Injectable()
export class ChatbotToolService {
  private readonly logger = new Logger(ChatbotToolService.name);

  constructor(
    @Inject(CHATBOT_TOOL_REPOSITORY)
    private readonly repo: ChatbotToolRepositoryPort,
  ) {}

  // ========== SCHEMAS ==========

  getOpenAiTools(): OpenAiTool[] {
    return [
      {
        type: 'function',
        function: {
          name: 'search_products',
          description: 'Tìm kiếm sản phẩm theo từ khóa, khoảng giá, hoặc danh mục',
          parameters: {
            type: 'object',
            properties: {
              q: { type: 'string', description: 'Từ khóa tìm kiếm (tên sản phẩm)' },
              categoryId: { type: 'string', description: 'Lọc theo mã danh mục (UUID)' },
              minPrice: { type: 'number', description: 'Giá tối thiểu' },
              maxPrice: { type: 'number', description: 'Giá tối đa' },
              limit: { type: 'number', description: 'Số kết quả tối đa (mặc định 5)' },
            },
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_product_details',
          description: 'Xem chi tiết một sản phẩm (mô tả, giá, tồn kho, hình ảnh)',
          parameters: {
            type: 'object',
            properties: {
              productId: { type: 'string', description: 'Mã sản phẩm (UUID)' },
            },
            required: ['productId'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_categories',
          description: 'Lấy danh sách danh mục sản phẩm',
          parameters: { type: 'object', properties: {} },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_store_summary',
          description: 'Lấy thống kê tổng quan cửa hàng (tổng sản phẩm, danh mục, danh sách sản phẩm kèm tên thật)',
          parameters: { type: 'object', properties: {} },
        },
      },
    ];
  }

  getGeminiTools(): GeminiTool[] {
    return [
      {
        functionDeclarations: [
          {
            name: 'search_products',
            description: 'Tìm kiếm sản phẩm theo từ khóa, khoảng giá, hoặc danh mục',
            parameters: {
              type: 'object',
              properties: {
                q: { type: 'string', description: 'Từ khóa tìm kiếm' },
                categoryId: { type: 'string', description: 'Mã danh mục' },
                minPrice: { type: 'number', description: 'Giá tối thiểu' },
                maxPrice: { type: 'number', description: 'Giá tối đa' },
                limit: { type: 'number', description: 'Số kết quả (mặc định 5)' },
              },
            },
          },
          {
            name: 'get_product_details',
            description: 'Xem chi tiết một sản phẩm',
            parameters: {
              type: 'object',
              properties: { productId: { type: 'string', description: 'Mã sản phẩm' } },
              required: ['productId'],
            },
          },
          {
            name: 'get_categories',
            description: 'Danh sách danh mục sản phẩm',
            parameters: { type: 'object', properties: {} },
          },
          {
            name: 'get_store_summary',
            description: 'Thống kê tổng quan cửa hàng, bao gồm danh sách sản phẩm kèm tên thật',
            parameters: { type: 'object', properties: {} },
          },
        ],
      },
    ];
  }

  // ========== EXECUTION ==========

  async execute(name: string, args: Record<string, unknown>): Promise<string> {
    this.logger.log(`Executing tool: ${name}`, args);

    try {
      switch (name) {
        case 'search_products':
          return await this.execSearchProducts(args);
        case 'get_product_details':
          return await this.execProductDetails(args as { productId: string });
        case 'get_categories':
          return await this.execCategories();
        case 'get_store_summary':
          return await this.execStoreSummary();
        default:
          return JSON.stringify({ error: `Unknown tool: ${name}` });
      }
    } catch (error) {
      this.logger.error(`Tool ${name} failed`, error);
      return JSON.stringify({ error: `Lỗi khi thực thi ${name}` });
    }
  }

  // ========== EXECUTORS ==========

  private async execSearchProducts(args: Record<string, unknown>): Promise<string> {
    const rows = await this.repo.searchProducts({
      q: args.q as string | undefined,
      categoryId: args.categoryId as string | undefined,
      minPrice: args.minPrice as number | undefined,
      maxPrice: args.maxPrice as number | undefined,
      limit: (args.limit as number) ?? 5,
    });

    if (rows.length === 0) {
      return JSON.stringify({ data: [], message: 'Không tìm thấy sản phẩm nào.' });
    }

    return JSON.stringify({
      data: rows.map((r) => ({
        id: r.id,
        name: r.name,
        price: Number(r.price).toLocaleString('vi-VN') + 'đ',
        stock: r.stock_quantity,
        status: r.status === 'active' ? 'Đang bán' : 'Nháp',
        category: r.category_name ?? 'Không có danh mục',
        description: r.short_description ?? '',
        imageUrl: r.image_url ?? '',
      })),
    });
  }

  private async execProductDetails(args: { productId: string }): Promise<string> {
    const p = await this.repo.getProductDetails(args.productId);
    if (!p) return JSON.stringify({ error: 'Không tìm thấy sản phẩm.' });

    const images = await this.repo.getProductImages(args.productId);

    return JSON.stringify({
      data: {
        id: p.id,
        name: p.name,
        sku: p.sku,
        price: Number(p.price).toLocaleString('vi-VN') + 'đ',
        stock: p.stock_quantity,
        status: p.status === 'active' ? 'Đang bán' : 'Nháp',
        origin: p.origin ?? 'Không rõ',
        category: p.category_name ?? 'Không có danh mục',
        description: p.short_description ?? '',
        detail: p.detail_description ?? '',
        usageGuide: p.usage_guide ?? '',
        warranty: p.warranty_policy ?? '',
        imageUrl: images[0]?.image_url ?? '',
        images: images.map((i) => i.image_url),
      },
    });
  }

  private async execCategories(): Promise<string> {
    const rows = await this.repo.getActiveCategories();

    if (rows.length === 0) {
      return JSON.stringify({ data: [], message: 'Chưa có danh mục nào.' });
    }

    return JSON.stringify({
      data: rows.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description ?? '',
        imageUrl: r.image_url ?? '',
      })),
    });
  }

  private async execStoreSummary(): Promise<string> {
    const summary = await this.repo.getStoreSummary();

    return JSON.stringify({
      data: summary,
      hint: 'Hãy giới thiệu các sản phẩm có tên thật từ danh sách recentProducts, đừng đặt tên giả.',
    });
  }
}
