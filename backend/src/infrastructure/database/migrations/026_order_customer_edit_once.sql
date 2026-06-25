alter table orders
  add column if not exists customer_edit_count integer not null default 0,
  add column if not exists customer_edited_at timestamptz null;
