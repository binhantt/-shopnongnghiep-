import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../../../infrastructure/database/pg-pool.token';
import type { ChatMessageEntity } from '../entities/chat-messages.entity';
import type { CreateChatMessageDto } from '../dto/chat-messages.dto';
import type { ChatMessagesRepositoryPort } from './chat-messages-repository.port';

@Injectable()
export class ChatMessagesRepository implements ChatMessagesRepositoryPort {
  constructor(@Inject(PG_POOL) private readonly db: Pool) {}

  async create(dto: CreateChatMessageDto): Promise<ChatMessageEntity> {
    const { rows } = await this.db.query<ChatMessageRow>(
      `insert into chat_messages (session_id, role, content, image_url)
       values ($1, $2, $3, $4)
       returning id, session_id, role, content, image_url, created_at`,
      [dto.sessionId, dto.role, dto.content, dto.imageUrl ?? null],
    );

    return this.toEntity(rows[0]);
  }

  async findBySession(sessionId: string): Promise<ChatMessageEntity[]> {
    const { rows } = await this.db.query<ChatMessageRow>(
      `select id, session_id, role, content, image_url, created_at
       from chat_messages
       where session_id = $1
       order by created_at asc`,
      [sessionId],
    );

    return rows.map((row) => this.toEntity(row));
  }

  async findAll(limit = 50, offset = 0): Promise<ChatMessageEntity[]> {
    const { rows } = await this.db.query<ChatMessageRow>(
      `select id, session_id, role, content, image_url, created_at
       from chat_messages
       order by created_at desc
       limit $1 offset $2`,
      [limit, offset],
    );

    return rows.map((row) => this.toEntity(row));
  }

  async countAll(): Promise<number> {
    const { rows } = await this.db.query<{ count: string }>(
      'select count(*) as count from chat_messages',
    );

    return Number(rows[0].count);
  }

  private toEntity(row: ChatMessageRow): ChatMessageEntity {
    return {
      id: row.id,
      sessionId: row.session_id,
      role: row.role,
      content: row.content,
      imageUrl: row.image_url ?? undefined,
      createdAt: row.created_at,
    };
  }
}

interface ChatMessageRow {
  id: string;
  session_id: string;
  role: 'user' | 'bot';
  content: string;
  image_url: string | null;
  created_at: string;
}
