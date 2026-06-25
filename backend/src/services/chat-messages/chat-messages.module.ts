import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { ChatMessagesController } from './chat-messages.controller';
import { ChatMessagesService } from './chat-messages.service';
import { CHAT_MESSAGES_REPOSITORY } from './repositories/chat-messages-repository.port';
import { ChatMessagesRepository } from './repositories/chat-messages.repository';

@Module({
  imports: [DatabaseModule],
  controllers: [ChatMessagesController],
  providers: [
    ChatMessagesService,
    { provide: CHAT_MESSAGES_REPOSITORY, useClass: ChatMessagesRepository },
  ],
  exports: [ChatMessagesService, CHAT_MESSAGES_REPOSITORY],
})
export class ChatMessagesModule {}
