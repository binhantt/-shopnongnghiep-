import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import type { ChatMessageEntity } from './entities/chat-messages.entity';
import type { CreateChatMessageDto } from './dto/chat-messages.dto';
import { ChatMessagesService } from './chat-messages.service';

@Controller('chat-messages')
export class ChatMessagesController {
  constructor(private readonly service: ChatMessagesService) {}

  @Post()
  @HttpCode(201)
  create(@Body() body: CreateChatMessageDto): Promise<ChatMessageEntity> {
    return this.service.create(body);
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('pageSize', new DefaultValuePipe(50), ParseIntPipe) pageSize: number,
  ): Promise<{
    data: ChatMessageEntity[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    return this.service.findAll(page, pageSize);
  }

  @Get('by-session')
  findBySession(
    @Query('sessionId') sessionId: string,
  ): Promise<ChatMessageEntity[]> {
    return this.service.findBySession(sessionId);
  }
}
