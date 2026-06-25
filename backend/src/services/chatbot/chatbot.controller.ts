import { Body, Controller, Post } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ChatbotService } from './chatbot.service';

export type SendMessageBody = {
  message: string;
  sessionId?: string;
  imageData?: string;  // base64
  imageMime?: string;  // image/jpeg, image/png...
};

@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbot: ChatbotService) {}

  @Post('send')
  async sendMessage(
    @Body() body: SendMessageBody,
  ): Promise<{ reply: string; sessionId: string }> {
    if (!body.message?.trim()) {
      return { reply: 'Vui lòng nhập tin nhắn.', sessionId: body.sessionId ?? '' };
    }

    const sessionId = body.sessionId || randomUUID();
    const reply = await this.chatbot.ask(
      body.message.trim(),
      sessionId,
      body.imageData ? { data: body.imageData, mime: body.imageMime || 'image/jpeg' } : undefined,
    );

    return { reply, sessionId };
  }
}
