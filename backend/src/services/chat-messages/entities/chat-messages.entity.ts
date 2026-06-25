export type MessageRole = 'user' | 'bot';

export interface ChatMessageEntity {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  imageUrl?: string;
  createdAt: string;
}
