create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  product_id uuid not null references products(id),
  product_name varchar(255) not null,
  quantity integer not null,
  unit_price numeric(14, 2) not null,
  total_price numeric(14, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_order_items_order_id on order_items (order_id);
create index if not exists ix_order_items_product_id on order_items (product_id);
create index if not exists ix_order_items_deleted_at on order_items (deleted_at);
