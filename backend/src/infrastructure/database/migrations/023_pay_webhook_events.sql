create table if not exists pay_webhook_events (
  id uuid primary key default gen_random_uuid(),
  source varchar(50) not null,
  status varchar(30) not null default 'received',
  reference varchar(255) null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists ix_pay_webhook_events_source
  on pay_webhook_events(source);

create index if not exists ix_pay_webhook_events_reference
  on pay_webhook_events(reference);

create index if not exists ix_pay_webhook_events_created_at
  on pay_webhook_events(created_at desc);
