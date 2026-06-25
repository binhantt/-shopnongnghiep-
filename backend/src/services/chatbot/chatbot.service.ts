import { Inject, Injectable, Logger } from '@nestjs/common';
import { ChatMessagesService } from '../chat-messages/chat-messages.service';
import { SETTINGS_REPOSITORY } from '../settings/repositories/settings-repository.port';
import type { SettingsRepositoryPort } from '../settings/repositories/settings-repository.port';
import { ChatbotToolService } from './chatbot-tool.service';

type AiProvider = 'openai' | 'gemini' | 'groq' | 'openrouter' | 'deepseek';

// URL mặc định cho từng provider (Gemini dùng cơ chế riêng)
const API_URLS: Record<string, string> = {
  openai:     'https://api.openai.com/v1/chat/completions',
  groq:       'https://api.groq.com/openai/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  deepseek:   'https://api.deepseek.com/v1/chat/completions',
};

export type ImageInput = {
  data: string;  // base64
  mime: string;  // image/jpeg, image/png...
};

type ContentItem = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);
  private readonly DEFAULT_SYSTEM_PROMPT =
    'Bạn là trợ lý hỗ trợ khách hàng của GreenHarvest - chợ nông sản hữu cơ. ' +
    'Bạn có thể tra cứu thông tin sản phẩm từ cơ sở dữ liệu để trả lời khách hàng. ' +
    'Nếu người dùng gửi hình ảnh, hãy xem xét nội dung trong ảnh để hỗ trợ. ' +
    'QUAN TRỌNG: Khi giới thiệu sản phẩm, LUÔN dùng tên thật từ dữ liệu, không tự đặt tên. ' +
    'Nếu dữ liệu có imageUrl, hãy hiển thị ảnh bằng markdown: ![tên](url) ' +
    'Trả lời ngắn gọn, thân thiện bằng tiếng Việt.';
  private readonly MAX_TOOL_ROUNDS = 5;

  constructor(
    @Inject(SETTINGS_REPOSITORY)
    private readonly settingsRepo: SettingsRepositoryPort,
    private readonly chatMessages: ChatMessagesService,
    private readonly toolService: ChatbotToolService,
  ) {}

  async ask(message: string, sessionId: string, image?: ImageInput): Promise<string> {
    const enabled = await this.settingsRepo.findOne('support_bot_enabled');
    if (!enabled || enabled.value !== true) return 'Bot hỗ trợ hiện đang tắt.';

    const apiKey = process.env.CHATBOT_API_KEY ||
      ((await this.settingsRepo.findOne('support_bot_api_key'))?.value as string | undefined);
    if (!apiKey) return 'Chưa cấu hình API key cho bot hỗ trợ.';

    const provider = this.detectProvider(apiKey);
    const model = await this.getModel(provider);
    const systemPrompt = await this.getSystemPrompt();

    const imageUrl = image ? `data:${image.mime};base64,${image.data}` : undefined;

    await this.saveMessage(sessionId, 'user', message, imageUrl);

    try {
      const reply = provider === 'gemini'
        ? await this.callGeminiWithTools(apiKey, model, systemPrompt, message, image)
        : await this.callChatCompletionsWithTools(apiKey, model, systemPrompt, message, provider, image);

      await this.saveMessage(sessionId, 'bot', reply);
      return reply;
    } catch (error) {
      this.logger.error('Chatbot API call failed', error);
      const msg = this.parseError(error);
      await this.saveMessage(sessionId, 'bot', msg);
      return msg;
    }
  }

  // ===================== PROVIDER DETECTION =====================

  private detectProvider(apiKey: string): AiProvider {
    if (process.env.CHATBOT_API_URL) return 'openai'; // custom URL = openai-compat
    if (process.env.CHATBOT_PROVIDER) {
      const p = process.env.CHATBOT_PROVIDER as AiProvider;
      if (API_URLS[p] || p === 'gemini') return p;
    }
    if (apiKey.startsWith('gsk_')) return 'groq';
    if (apiKey.startsWith('sk-or-')) return 'openrouter';
    if (apiKey.startsWith('sk-')) return 'openai';
    if (apiKey.startsWith('AIza') || apiKey.startsWith('AQ.')) return 'gemini';
    // fallback: dùng CHATBOT_API_URL nếu có, không thì openai
    return 'openai';
  }

  private defaultModel(provider: AiProvider): string {
    switch (provider) {
      case 'gemini':     return 'gemini-2.0-flash';
      case 'groq':       return 'llama3-70b-8192';
      case 'openrouter': return 'openai/gpt-4o-mini';
      case 'deepseek':   return 'deepseek-chat';
      default:           return 'gpt-4o-mini';
    }
  }

  private getApiUrl(provider: AiProvider): string {
    if (provider === 'gemini') return ''; // không dùng
    return process.env.CHATBOT_API_URL || API_URLS[provider] || API_URLS.openai;
  }

  // ===================== SETTINGS HELPERS =====================

  private async getSystemPrompt(): Promise<string> {
    try {
      const setting = await this.settingsRepo.findOne('support_bot_system_prompt');
      const custom = setting?.value as string | undefined;
      if (custom && custom.trim()) return custom.trim();
    } catch { /* fallback */ }
    return this.DEFAULT_SYSTEM_PROMPT;
  }

  private async getModel(provider: AiProvider): Promise<string> {
    if (process.env.CHATBOT_MODEL) return process.env.CHATBOT_MODEL;
    try {
      const setting = await this.settingsRepo.findOne('support_bot_model');
      const custom = setting?.value as string | undefined;
      if (custom && custom.trim()) return custom.trim();
    } catch { /* fallback */ }
    return this.defaultModel(provider);
  }

  // ===================== OPENAI-COMPATIBLE (OpenAI / Groq / custom URL) =====================

  private async callChatCompletionsWithTools(
    apiKey: string,
    model: string,
    systemPrompt: string,
    message: string,
    provider: AiProvider,
    image?: ImageInput,
  ): Promise<string> {
    const url = this.getApiUrl(provider);
    const tools = this.toolService.getOpenAiTools();

    const userContent: string | ContentItem[] = image
      ? [
          { type: 'text', text: message },
          { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.data}` } },
        ]
      : message;

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ];

    for (let round = 0; round < this.MAX_TOOL_ROUNDS; round++) {
      const body: Record<string, unknown> = {
        model,
        messages,
        max_tokens: 800,
        temperature: 0.7,
      };
      if (round === 0) body.tools = tools;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = (await response.json()) as ChatCompletionResponse;
      const choice = data.choices?.[0];
      if (!choice?.message) return 'Không có phản hồi từ AI.';

      const msg = choice.message;

      // No tool calls → final answer
      if (!msg.tool_calls || msg.tool_calls.length === 0) {
        return msg.content || 'Không có phản hồi từ AI.';
      }

      // Add assistant message with tool_calls
      messages.push({ role: 'assistant', ...msg });

      // Execute each tool and append results
      for (const tc of msg.tool_calls) {
        const result = await this.toolService.execute(
          tc.function.name,
          JSON.parse(tc.function.arguments),
        );
        messages.push({
          role: 'tool',
          tool_call_id: tc.id,
          content: result,
        });
      }
    }

    return 'Bot không thể xử lý yêu cầu sau nhiều lần thử.';
  }

  // ===================== GEMINI =====================

  private async callGeminiWithTools(
    apiKey: string,
    model: string,
    systemPrompt: string,
    message: string,
    image?: ImageInput,
  ): Promise<string> {
    const tools = this.toolService.getGeminiTools();

    const parts: GeminiPart[] = image
      ? [
          { text: message },
          { inlineData: { mimeType: image.mime, data: image.data } },
        ]
      : [{ text: message }];

    const contents: GeminiContent[] = [
      { role: 'user', parts },
    ];

    for (let round = 0; round < this.MAX_TOOL_ROUNDS; round++) {
      const body: Record<string, unknown> = {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 800, temperature: 0.7 },
      };
      if (round === 0) body.tools = tools;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(30000),
        },
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = (await response.json()) as GeminiResponse;
      const candidate = data.candidates?.[0];
      const part = candidate?.content?.parts?.[0];
      if (!part) return 'Không có phản hồi từ AI.';

      // Function call
      if (part.functionCall) {
        const fc = part.functionCall;
        contents.push({
          role: 'model',
          parts: [{ functionCall: fc }],
        });

        const result = await this.toolService.execute(
          fc.name,
          fc.args as Record<string, unknown>,
        );

        contents.push({
          role: 'function',
          parts: [{
            functionResponse: {
              name: fc.name,
              response: { response: result },
            },
          }],
        });
        continue;
      }

      // Text response
      return part.text || 'Không có phản hồi từ AI.';
    }

    return 'Bot không thể xử lý yêu cầu sau nhiều lần thử.';
  }

  // ===================== ERROR HANDLING =====================

  private parseError(error: unknown): string {
    if (error instanceof Error) {
      const msg = error.message;

      if (msg.startsWith('OpenAI API error:') || msg.startsWith('Groq API error:')) {
        const code = msg.split(': ')[1];
        if (code === '401') return 'API key không hợp lệ. Vui lòng kiểm tra lại trong phần Cài đặt.';
        if (code === '429') return 'Đã vượt quá giới hạn API. Vui lòng thử lại sau.';
      }

      if (msg.startsWith('Gemini API error:')) {
        const code = msg.split(': ')[1];
        if (code === '400') return 'API key không hợp lệ hoặc model không đúng.';
        if (code === '429') return 'Đã vượt quá giới hạn API. Vui lòng thử lại sau.';
        if (code === '403') return 'API key không có quyền truy cập.';
      }
    }
    return 'Xin lỗi, bot hỗ trợ đang gặp sự cố. Vui lòng thử lại sau.';
  }

  private async saveMessage(
    sessionId: string,
    role: 'user' | 'bot',
    content: string,
    imageUrl?: string,
  ): Promise<void> {
    try {
      await this.chatMessages.create({ sessionId, role, content, imageUrl });
    } catch (error) {
      this.logger.error('Failed to save chat message', error);
    }
  }
}

// ===================== TYPES =====================

interface ChatMessage {
  role: string;
  content?: string | ContentItem[];
  tool_calls?: ToolCallDef[];
  tool_call_id?: string;
}

interface ToolCallDef {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

interface ChatCompletionResponse {
  choices: {
    message: {
      content?: string;
      tool_calls?: ToolCallDef[];
    };
  }[];
}

interface GeminiContent {
  role: string;
  parts: GeminiPart[];
}

interface GeminiPart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
  functionCall?: { name: string; args: object };
  functionResponse?: { name: string; response: object };
}

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: GeminiPart[];
    };
  }[];
}
