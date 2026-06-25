alter table pay_transactions
  add column if not exists external_reference varchar(120),
  add column if not exists metadata jsonb not null default '{}'::jsonb;

create unique index if not exists ux_pay_transactions_external_reference
  on pay_transactions(external_reference)
  where external_reference is not null;
