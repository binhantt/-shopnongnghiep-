create table if not exists idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  idempotency_key varchar(120) not null unique,
  request_hash varchar(64) not null,
  status varchar(30) not null default 'pending',
  response_status integer null,
  response_body jsonb null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ix_idempotency_keys_status
  on idempotency_keys(status);

create index if not exists ix_idempotency_keys_expires_at
  on idempotency_keys(expires_at);
