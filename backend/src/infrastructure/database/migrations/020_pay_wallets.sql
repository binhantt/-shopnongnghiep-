create table if not exists pay_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id),
  balance numeric(14,2) not null default 0 check (balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pay_transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references pay_wallets(id),
  type varchar(40) not null,
  amount numeric(14,2) not null check (amount > 0),
  status varchar(40) not null default 'success',
  provider varchar(80),
  description text,
  created_at timestamptz not null default now()
);

create index if not exists idx_pay_transactions_wallet
  on pay_transactions(wallet_id, created_at desc);

insert into abac_policies (code, effect, action, resource, condition)
values
  ('admin_pay_all', 'allow', '*', 'pay', '{"role":"admin"}'),
  ('customer_pay_read', 'allow', 'read', 'pay', '{"role":"customer"}'),
  ('customer_pay_update', 'allow', 'update', 'pay', '{"role":"customer"}')
on conflict (code) do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'admin_pay_all'
where r.code = 'admin'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_pay_read'
where r.code = 'customer'
on conflict do nothing;

insert into role_policies (role_id, policy_id)
select r.id, p.id from roles r join abac_policies p on p.code = 'customer_pay_update'
where r.code = 'customer'
on conflict do nothing;
