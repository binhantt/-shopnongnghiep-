with demo_users as (
  insert into users (email, full_name, provider, attributes, is_active, created_at, updated_at)
  values
    ('linh.nguyen@example.com', 'Nguyen Ngoc Linh', 'email', '{"phone":"0901000001","province":"TP Ho Chi Minh"}', true, now() - interval '12 days', now() - interval '2 days'),
    ('mai.tran@example.com', 'Tran Ha Mai', 'email', '{"phone":"0901000002","province":"Ha Noi"}', true, now() - interval '9 days', now() - interval '1 day'),
    ('vy.pham@example.com', 'Pham Tuong Vy', 'email', '{"phone":"0901000003","province":"Da Nang"}', true, now() - interval '7 days', now() - interval '3 hours'),
    ('han.le@example.com', 'Le My Han', 'email', '{"phone":"0901000004","province":"Can Tho"}', false, now() - interval '5 days', now() - interval '5 days')
  on conflict do nothing
  returning id
)
insert into user_roles (user_id, role_id)
select u.id, r.id
from users u
join roles r on r.code = 'customer'
where u.email in (
  'linh.nguyen@example.com',
  'mai.tran@example.com',
  'vy.pham@example.com',
  'han.le@example.com'
)
on conflict do nothing;

update products
set stock_quantity = case sku
  when 'LD-ARGAN-HAIR' then 8
  when 'LD-SERUM-C15' then 14
  when 'LD-SUNSCREEN-TONE' then 21
  when 'LD-LIP-VELVET' then 33
  when 'LD-ROSE-BODY' then 18
  else stock_quantity
end
where sku in (
  'LD-ARGAN-HAIR',
  'LD-SERUM-C15',
  'LD-SUNSCREEN-TONE',
  'LD-LIP-VELVET',
  'LD-ROSE-BODY'
);

insert into orders (
  order_code,
  user_id,
  customer_name,
  customer_phone,
  customer_email,
  shipping_address,
  status,
  total_amount,
  order_success_at,
  created_at,
  updated_at
)
values
  (
    'LDD-2026-001',
    (select id from users where email = 'linh.nguyen@example.com' and deleted_at is null limit 1),
    'Nguyen Ngoc Linh',
    '0901000001',
    'linh.nguyen@example.com',
    '12 Nguyen Trai, Quan 1, TP Ho Chi Minh',
    'success',
    658000,
    now() - interval '5 days',
    now() - interval '6 days',
    now() - interval '5 days'
  ),
  (
    'LDD-2026-002',
    (select id from users where email = 'mai.tran@example.com' and deleted_at is null limit 1),
    'Tran Ha Mai',
    '0901000002',
    'mai.tran@example.com',
    '88 Lang Ha, Dong Da, Ha Noi',
    'shipping',
    448000,
    null,
    now() - interval '4 days',
    now() - interval '1 day'
  ),
  (
    'LDD-2026-003',
    (select id from users where email = 'vy.pham@example.com' and deleted_at is null limit 1),
    'Pham Tuong Vy',
    '0901000003',
    'vy.pham@example.com',
    '21 Bach Dang, Hai Chau, Da Nang',
    'processing',
    368000,
    null,
    now() - interval '2 days',
    now() - interval '8 hours'
  ),
  (
    'LDD-2026-004',
    null,
    'Hoang Minh Chau',
    '0901000005',
    'chau.hoang@example.com',
    '45 Tran Hung Dao, Ninh Kieu, Can Tho',
    'pending',
    149000,
    null,
    now() - interval '1 day',
    now() - interval '1 day'
  ),
  (
    'LDD-2026-005',
    (select id from users where email = 'linh.nguyen@example.com' and deleted_at is null limit 1),
    'Nguyen Ngoc Linh',
    '0901000001',
    'linh.nguyen@example.com',
    '12 Nguyen Trai, Quan 1, TP Ho Chi Minh',
    'cancelled',
    219000,
    null,
    now() - interval '10 days',
    now() - interval '9 days'
  ),
  (
    'LDD-2026-006',
    (select id from users where email = 'mai.tran@example.com' and deleted_at is null limit 1),
    'Tran Ha Mai',
    '0901000002',
    'mai.tran@example.com',
    '88 Lang Ha, Dong Da, Ha Noi',
    'success',
    557000,
    now() - interval '12 hours',
    now() - interval '18 hours',
    now() - interval '12 hours'
  )
on conflict do nothing;

insert into order_items (order_id, product_id, product_name, quantity, unit_price, total_price)
select o.id, p.id, p.name, item.quantity, item.unit_price, item.quantity * item.unit_price
from (
  values
    ('LDD-2026-001', 'LD-SERUM-C15', 2, 329000),
    ('LDD-2026-002', 'LD-SUNSCREEN-TONE', 1, 259000),
    ('LDD-2026-002', 'LD-LIP-VELVET', 1, 189000),
    ('LDD-2026-003', 'LD-ARGAN-HAIR', 1, 219000),
    ('LDD-2026-003', 'LD-ROSE-BODY', 1, 149000),
    ('LDD-2026-004', 'LD-ROSE-BODY', 1, 149000),
    ('LDD-2026-005', 'LD-ARGAN-HAIR', 1, 219000),
    ('LDD-2026-006', 'LD-SERUM-C15', 1, 329000),
    ('LDD-2026-006', 'LD-MASK-B5', 2, 39000),
    ('LDD-2026-006', 'LD-LIP-VELVET', 1, 150000)
) as item(order_code, sku, quantity, unit_price)
join orders o on o.order_code = item.order_code and o.deleted_at is null
join products p on p.sku = item.sku and p.deleted_at is null
where not exists (
  select 1
  from order_items existing
  where existing.order_id = o.id
    and existing.product_id = p.id
    and existing.deleted_at is null
);
