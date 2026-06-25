create table if not exists cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  product_id uuid not null references products(id),
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_cart_items_user on cart_items(user_id) where deleted_at is null;
create unique index if not exists idx_cart_items_user_product_active
  on cart_items(user_id, product_id) where deleted_at is null;

insert into abac_policies (code, effect, action, resource, condition)
values
  ('customer_cart_read', 'allow', 'read', 'cart', '{"role":"customer"}'),
  ('customer_cart_update', 'allow', 'update', 'cart', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_cart_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_cart_update'
where r.code = 'customer'
on conflict do nothing;
