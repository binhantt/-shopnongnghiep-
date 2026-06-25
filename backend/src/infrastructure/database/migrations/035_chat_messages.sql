create table if not exists chat_messages (
  id         uuid        default gen_random_uuid() primary key,
  session_id varchar(64) not null,
  role       varchar(10) not null check (role in ('user', 'bot')),
  content    text        not null,
  created_at timestamptz default now()
);

create index if not exists idx_chat_messages_session_id on chat_messages (session_id);
create index if not exists idx_chat_messages_created_at on chat_messages (created_at desc);
