insert into system_settings(key, value)
values ('support_bot_enabled', to_jsonb(false))
on conflict (key) do nothing;

insert into system_settings(key, value)
values ('support_bot_api_key', '""'::jsonb)
on conflict (key) do nothing;
