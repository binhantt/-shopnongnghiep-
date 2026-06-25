create table if not exists order_status_trackings (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  from_status varchar(50) null,
  to_status varchar(50) not null,
  reason text null,
  created_by uuid null references users(id),
  created_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_order_status_order_id on order_status_trackings (order_id);
create index if not exists ix_order_status_to_status on order_status_trackings (to_status);
create index if not exists ix_order_status_created_at on order_status_trackings (created_at);
create index if not exists ix_order_status_deleted_at on order_status_trackings (deleted_at);
