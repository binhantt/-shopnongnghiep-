create table if not exists order_delivery_trackings (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  carrier_name varchar(160) null,
  tracking_code varchar(160) null,
  delivery_status varchar(50) not null default 'waiting',
  note text null,
  created_by uuid null references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_order_delivery_order_id on order_delivery_trackings (order_id);
create index if not exists ix_order_delivery_tracking_code on order_delivery_trackings (tracking_code);
create index if not exists ix_order_delivery_status on order_delivery_trackings (delivery_status);
create index if not exists ix_order_delivery_deleted_at on order_delivery_trackings (deleted_at);
