import type { ChatMessageEntity } from '../entities/chat-messages.entity';
import type { CreateChatMessageDto } from '../dto/chat-messages.dto';

export const CHAT_MESSAGES_REPOSITORY = Symbol('CHAT_MESSAGES_REPOSITORY');

export interface ChatMessagesRepositoryPort {
  create(dto: CreateChatMessageDto): Promise<ChatMessageEntity>;
  findBySession(sessionId: string): Promise<ChatMessageEntity[]>;
  findAll(limit?: number, offset?: number): Promise<ChatMessageEntity[]>;
  countAll(): Promise<number>;
}
