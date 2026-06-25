create table if not exists order_return_reasons (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  order_item_id uuid null references order_items(id),
  reason text not null,
  evidence jsonb not null default '{}'::jsonb,
  status varchar(40) not null default 'pending',
  created_by uuid null references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_return_reasons_order_id on order_return_reasons (order_id);
create index if not exists ix_return_reasons_order_item_id on order_return_reasons (order_item_id);
create index if not exists ix_return_reasons_status on order_return_reasons (status);
create index if not exists ix_return_reasons_deleted_at on order_return_reasons (deleted_at);
create index if not exists ix_return_reasons_evidence on order_return_reasons using gin (evidence);
