import { Inject, Injectable } from '@nestjs/common';
import type { ChatMessageEntity } from './entities/chat-messages.entity';
import type { CreateChatMessageDto } from './dto/chat-messages.dto';
import { CHAT_MESSAGES_REPOSITORY } from './repositories/chat-messages-repository.port';
import type { ChatMessagesRepositoryPort } from './repositories/chat-messages-repository.port';

@Injectable()
export class ChatMessagesService {
  constructor(
    @Inject(CHAT_MESSAGES_REPOSITORY)
    private readonly repo: ChatMessagesRepositoryPort,
  ) {}

  async create(dto: CreateChatMessageDto): Promise<ChatMessageEntity> {
    return this.repo.create(dto);
  }

  async findBySession(sessionId: string): Promise<ChatMessageEntity[]> {
    return this.repo.findBySession(sessionId);
  }

  async findAll(page = 1, pageSize = 50): Promise<{
    data: ChatMessageEntity[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const offset = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      this.repo.findAll(pageSize, offset),
      this.repo.countAll(),
    ]);

    return { data, total, page, pageSize };
  }
}
