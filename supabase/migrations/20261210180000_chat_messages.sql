-- Chat général et de guilde : messages courts entre joueurs authentifiés.
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null,
  user_id uuid not null default auth.uid(),
  codename text not null default 'Shinobi',
  content text not null check (char_length(content) between 1 and 240),
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_channel_idx on public.chat_messages (channel, created_at desc);
alter table public.chat_messages enable row level security;
drop policy if exists "chat_messages_select" on public.chat_messages;
create policy "chat_messages_select" on public.chat_messages for select using (true);
drop policy if exists "chat_messages_insert" on public.chat_messages;
create policy "chat_messages_insert" on public.chat_messages for insert with check (auth.uid() = user_id and char_length(codename) <= 24);
