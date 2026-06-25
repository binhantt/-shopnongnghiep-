import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { ChatMessagesModule } from '../chat-messages/chat-messages.module';
import { IdentityModule } from '../identity/identity.module';
import { SettingsModule } from '../settings/settings.module';
import { ChatbotController } from './chatbot.controller';
import { ChatbotService } from './chatbot.service';
import { ChatbotToolService } from './chatbot-tool.service';
import { CHATBOT_TOOL_REPOSITORY } from './repositories/chatbot-tool-repository.port';
import { ChatbotToolRepository } from './repositories/chatbot-tool.repository';

@Module({
  imports: [DatabaseModule, IdentityModule, SettingsModule, ChatMessagesModule],
  controllers: [ChatbotController],
  providers: [
    ChatbotService,
    ChatbotToolService,
    { provide: CHATBOT_TOOL_REPOSITORY, useClass: ChatbotToolRepository },
  ],
})
export class ChatbotModule {}
