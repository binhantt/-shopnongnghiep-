alter table orders
  add column if not exists payment_method varchar(40) not null default 'bank_transfer';

create index if not exists ix_orders_payment_method on orders(payment_method);
