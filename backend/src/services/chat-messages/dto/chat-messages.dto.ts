export interface CreateChatMessageDto {
  sessionId: string;
  role: 'user' | 'bot';
  content: string;
  imageUrl?: string;
}
