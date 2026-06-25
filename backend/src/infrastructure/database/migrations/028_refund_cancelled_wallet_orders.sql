with refundable_orders as (
  select
    pw.id as wallet_id,
    o.order_code,
    coalesce(sum(pt.amount), 0) as amount
  from orders o
  join pay_wallets pw on pw.user_id = o.user_id
  join pay_transactions pt
    on pt.wallet_id = pw.id
    and pt.type = 'order_payment'
    and pt.status = 'success'
    and pt.external_reference = o.order_code
  where o.deleted_at is null
    and o.payment_method = 'wallet'
    and o.status in ('cancelled', 'returned')
  group by pw.id, o.order_code
),
inserted_refunds as (
  insert into pay_transactions(
    wallet_id,
    type,
    amount,
    status,
    provider,
    description,
    external_reference,
    metadata
  )
  select
    wallet_id,
    'order_refund',
    amount,
    'success',
    'wallet',
    'Hoan tien don hang ' || order_code,
    order_code || ':refund',
    jsonb_build_object('orderCode', order_code, 'refundReason', 'Backfill cancelled wallet order')
  from refundable_orders
  where amount > 0
  on conflict (external_reference) where external_reference is not null do nothing
  returning wallet_id, amount
),
wallet_refunds as (
  select wallet_id, sum(amount) as amount
  from inserted_refunds
  group by wallet_id
)
update pay_wallets
set balance = balance + wallet_refunds.amount,
  updated_at = now()
from wallet_refunds
where pay_wallets.id = wallet_refunds.wallet_id;
