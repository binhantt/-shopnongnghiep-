insert into system_settings(key, value)
values ('support_bot_model', '""'::jsonb)
on conflict (key) do nothing;
