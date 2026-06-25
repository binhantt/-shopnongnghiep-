create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_code varchar(80) not null,
  user_id uuid null references users(id),
  customer_name varchar(255) not null,
  customer_phone varchar(40) not null,
  customer_email varchar(255) null,
  shipping_address text not null,
  status varchar(40) not null default 'pending',
  total_amount numeric(14, 2) not null default 0,
  order_success_at timestamptz null,
  not_order_reason text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create unique index if not exists ux_orders_code_active
  on orders (lower(order_code)) where deleted_at is null;

create index if not exists ix_orders_user_id on orders (user_id);
create index if not exists ix_orders_status on orders (status);
create index if not exists ix_orders_updated_at on orders (updated_at);
create index if not exists ix_orders_deleted_at on orders (deleted_at);
create index if not exists ix_orders_search_customer on orders using gin (customer_name gin_trgm_ops);
