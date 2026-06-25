insert into system_settings(key, value)
values ('support_bot_system_prompt', '""'::jsonb)
on conflict (key) do nothing;
