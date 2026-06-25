create table if not exists outbox_events (
  id uuid primary key default gen_random_uuid(),
  aggregate_type varchar(80) not null,
  aggregate_id varchar(120) not null,
  event_type varchar(120) not null,
  payload jsonb not null,
  headers jsonb not null default '{}'::jsonb,
  status varchar(30) not null default 'pending',
  created_at timestamptz not null default now(),
  processed_at timestamptz null
);

create index if not exists ix_outbox_events_aggregate
  on outbox_events(aggregate_type, aggregate_id);

create index if not exists ix_outbox_events_event_type
  on outbox_events(event_type);

create index if not exists ix_outbox_events_status_created_at
  on outbox_events(status, created_at);
