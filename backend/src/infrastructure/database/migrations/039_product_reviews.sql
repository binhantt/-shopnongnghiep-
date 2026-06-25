create table if not exists product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  user_id uuid not null references users(id),
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text null,
  image_url text null,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists ix_product_reviews_product_id
  on product_reviews (product_id) where deleted_at is null;

create index if not exists ix_product_reviews_user_id
  on product_reviews (user_id) where deleted_at is null;

create index if not exists ix_product_reviews_rating
  on product_reviews (rating) where deleted_at is null;

-- ABAC policies
insert into abac_policies (code, effect, action, resource, condition)
values
  ('customer_product_reviews_create', 'allow', 'create', 'product_reviews', '{"role":"customer"}'),
  ('customer_product_reviews_read', 'allow', 'read', 'product_reviews', '{"role":"customer"}'),
  ('customer_product_reviews_delete', 'allow', 'delete', 'product_reviews', '{"role":"customer"}'),
  ('admin_product_reviews_all', 'allow', '*', 'product_reviews', '{"role":"admin"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_product_reviews_create'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_product_reviews_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_product_reviews_delete'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_product_reviews_all'
where r.code = 'admin'
on conflict do nothing;
