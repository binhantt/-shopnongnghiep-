create table if not exists order_cancel_reasons (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  reason text not null,
  source varchar(40) not null default 'customer',
  created_by uuid null references users(id),
  created_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_cancel_reasons_order_id on order_cancel_reasons (order_id);
create index if not exists ix_cancel_reasons_source on order_cancel_reasons (source);
create index if not exists ix_cancel_reasons_created_at on order_cancel_reasons (created_at);
create index if not exists ix_cancel_reasons_deleted_at on order_cancel_reasons (deleted_at);
