// ---- Tool definition types (OpenAI-compatible) ----
export type OpenAiTool = {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required?: string[];
    };
  };
};

// ---- Tool definition types (Gemini) ----
export type GeminiTool = {
  functionDeclarations: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required?: string[];
    };
  }[];
};

// ---- Execution ----
export type ToolCall = {
  id: string;
  name: string;
  args: Record<string, unknown>;
};

export type ToolResult = {
  role: 'tool';
  toolCallId: string;
  name: string;
  content: string;
};

// ---- Product search result row ----
export interface ProductSearchRow {
  id: string;
  name: string;
  price: string;
  stock_quantity: number;
  status: string;
  short_description: string | null;
  category_name: string | null;
  image_url: string | null;
}

export interface ProductDetailRow {
  id: string;
  name: string;
  price: string;
  stock_quantity: number;
  status: string;
  short_description: string | null;
  origin: string | null;
  sku: string;
  category_name: string | null;
  detail_description: string | null;
  usage_guide: string | null;
  warranty_policy: string | null;
}

export interface ProductImageRow {
  image_url: string;
  alt_text: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
}

export interface StoreSummaryData {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  recentProducts: { id: string; name: string; price: string; category: string; imageUrl: string }[];
  categoryNames: string[];
}
