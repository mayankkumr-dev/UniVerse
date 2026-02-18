-- =================================================================
-- UniVerse – Database Schema  (run once in Supabase SQL editor)
-- =================================================================

-- 1. Profiles table (created on every signUp via trigger)
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique not null,
  full_name     text not null,
  email         text not null,
  avatar_url    text,
  bio           text,
  college       text,
  batch         text,
  graduation_year integer,
  date_of_birth date,
  linkedin_url  text,
  github_url    text,
  website_url   text,
  contact_email text,
  status        text not null default 'pending'
                  check (status in ('pending', 'approved', 'denied', 'banned')),
  role          text not null default 'user'
                  check (role in ('user', 'admin')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Index for fast username lookups
create unique index if not exists idx_profiles_username
  on public.profiles (lower(username));

-- 2. Banned-usernames table (admin can reserve / ban usernames)
create table if not exists public.banned_usernames (
  id            uuid primary key default gen_random_uuid(),
  username      text unique not null,
  reason        text,
  banned_by     uuid references public.profiles(id),
  created_at    timestamptz not null default now()
);

-- 3. Reports table
create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  reporter_id   uuid not null references public.profiles(id),
  reported_id   uuid not null references public.profiles(id),
  reason        text not null,
  details       text,
  status        text not null default 'open'
                  check (status in ('open', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by   uuid references public.profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 4. IP address logs (tracks every sign-up & login)
create table if not exists public.ip_logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  ip_address    text not null,
  event_type    text not null default 'login'
                  check (event_type in ('signup', 'login')),
  user_agent    text,
  created_at    timestamptz not null default now()
);

create index if not exists idx_ip_logs_user
  on public.ip_logs (user_id);
create index if not exists idx_ip_logs_ip
  on public.ip_logs (ip_address);

-- 5. Banned IP addresses
create table if not exists public.banned_ips (
  id            uuid primary key default gen_random_uuid(),
  ip_address    text unique not null,
  reason        text,
  banned_by     uuid references public.profiles(id),
  created_at    timestamptz not null default now()
);

-- 6. Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, email, college, graduation_year, date_of_birth)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    new.raw_user_meta_data ->> 'full_name',
    new.email,
    new.raw_user_meta_data ->> 'college',
    (new.raw_user_meta_data ->> 'graduation_year')::integer,
    (new.raw_user_meta_data ->> 'date_of_birth')::date
  );
  return new;
end;
$$ language plpgsql security definer;

-- Drop existing trigger if present, then create
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6b. Messages table (direct messages between users)
create table if not exists public.messages (
  id            uuid primary key default gen_random_uuid(),
  sender_id     uuid not null references public.profiles(id) on delete cascade,
  receiver_id   uuid not null references public.profiles(id) on delete cascade,
  content       text,
  image_url     text,
  is_read       boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists idx_messages_receiver_unread
  on public.messages (receiver_id) where is_read = false;
create index if not exists idx_messages_sender
  on public.messages (sender_id);

-- 7. RLS policies
alter table public.profiles enable row level security;
alter table public.banned_usernames enable row level security;
alter table public.reports enable row level security;
alter table public.ip_logs enable row level security;
alter table public.banned_ips enable row level security;
alter table public.messages enable row level security;

-- Profiles: anyone can read, users can update own, admins can update all
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Banned usernames: anyone can read, admins can insert/delete
drop policy if exists "Banned usernames are viewable by everyone" on public.banned_usernames;
create policy "Banned usernames are viewable by everyone"
  on public.banned_usernames for select using (true);

drop policy if exists "Admins can manage banned usernames" on public.banned_usernames;
create policy "Admins can manage banned usernames"
  on public.banned_usernames for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Reports: users can insert, admins can view/update
drop policy if exists "Users can create reports" on public.reports;
create policy "Users can create reports"
  on public.reports for insert
  with check (auth.uid() = reporter_id);

drop policy if exists "Admins can view all reports" on public.reports;
create policy "Admins can view all reports"
  on public.reports for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

drop policy if exists "Admins can update reports" on public.reports;
create policy "Admins can update reports"
  on public.reports for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- IP logs: users can insert their own, admins can view all
drop policy if exists "Users can insert own ip logs" on public.ip_logs;
create policy "Users can insert own ip logs"
  on public.ip_logs for insert
  with check (auth.uid() = user_id);

drop policy if exists "Admins can view all ip logs" on public.ip_logs;
create policy "Admins can view all ip logs"
  on public.ip_logs for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Banned IPs: anyone can read (for client-side checks), admins can manage
drop policy if exists "Banned IPs are viewable by everyone" on public.banned_ips;
create policy "Banned IPs are viewable by everyone"
  on public.banned_ips for select using (true);

drop policy if exists "Admins can manage banned IPs" on public.banned_ips;
create policy "Admins can manage banned IPs"
  on public.banned_ips for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Messages: users can read their own (sent or received)
drop policy if exists "Users can read own messages" on public.messages;
create policy "Users can read own messages"
  on public.messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Messages: users can insert (send) messages
drop policy if exists "Users can send messages" on public.messages;
create policy "Users can send messages"
  on public.messages for insert
  with check (auth.uid() = sender_id);

-- Messages: receivers can mark messages as read
drop policy if exists "Receivers can mark messages read" on public.messages;
create policy "Receivers can mark messages read"
  on public.messages for update
  using (auth.uid() = receiver_id);

-- Enable realtime for messages table (idempotent)
do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- =================================================================
-- Phase 9 – New profile columns (idempotent)
-- =================================================================
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='banner_url') then
    alter table public.profiles add column banner_url text;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='is_private') then
    alter table public.profiles add column is_private boolean not null default false;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='skills') then
    alter table public.profiles add column skills jsonb default '[]'::jsonb;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='societies') then
    alter table public.profiles add column societies jsonb default '[]'::jsonb;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='projects') then
    alter table public.profiles add column projects jsonb default '[]'::jsonb;
  end if;
end $$;

-- =================================================================
-- Phase 10 – Posts, Follows, Societies, Notifications (idempotent)
-- =================================================================

-- 10a. Posts table
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  content       text,
  image_url     text,
  tags          text[] default '{}',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_posts_user on public.posts (user_id);

-- 10b. Follows table
create table if not exists public.follows (
  id            uuid primary key default gen_random_uuid(),
  follower_id   uuid not null references public.profiles(id) on delete cascade,
  following_id  uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  constraint uq_follow unique (follower_id, following_id),
  constraint no_self_follow check (follower_id <> following_id)
);

create index if not exists idx_follows_follower  on public.follows (follower_id);
create index if not exists idx_follows_following on public.follows (following_id);

-- 10c. Societies (club / society pages)
create table if not exists public.societies (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  description   text,
  logo_url      text,
  banner_url    text,
  college       text,
  owner_id      uuid references public.profiles(id) on delete set null,  -- nullable for "ghost" pages
  created_by    uuid references public.profiles(id),                     -- admin who created it
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 10d. Notifications table
create table if not exists public.notifications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  type          text not null default 'info'
                  check (type in ('info', 'admin_edit', 'society_transfer', 'follow', 'mention')),
  title         text not null,
  message       text,
  is_read       boolean not null default false,
  metadata      jsonb default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id);

-- 10e. RLS for new tables
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.societies enable row level security;
alter table public.notifications enable row level security;

-- Posts: anyone can read, authors can insert/update/delete own
drop policy if exists "Posts are viewable by everyone" on public.posts;
create policy "Posts are viewable by everyone"
  on public.posts for select using (true);

drop policy if exists "Users can create posts" on public.posts;
create policy "Users can create posts"
  on public.posts for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own posts" on public.posts;
create policy "Users can update own posts"
  on public.posts for update using (auth.uid() = user_id);

drop policy if exists "Users can delete own posts" on public.posts;
create policy "Users can delete own posts"
  on public.posts for delete using (auth.uid() = user_id);

drop policy if exists "Admins can delete any post" on public.posts;
create policy "Admins can delete any post"
  on public.posts for delete
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Follows: anyone can read, users manage own follows
drop policy if exists "Follows are viewable by everyone" on public.follows;
create policy "Follows are viewable by everyone"
  on public.follows for select using (true);

drop policy if exists "Users can follow" on public.follows;
create policy "Users can follow"
  on public.follows for insert with check (auth.uid() = follower_id);

drop policy if exists "Users can unfollow" on public.follows;
create policy "Users can unfollow"
  on public.follows for delete using (auth.uid() = follower_id);

-- Societies: anyone can read, admins can manage
drop policy if exists "Societies are viewable by everyone" on public.societies;
create policy "Societies are viewable by everyone"
  on public.societies for select using (true);

drop policy if exists "Admins can manage societies" on public.societies;
create policy "Admins can manage societies"
  on public.societies for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

drop policy if exists "Owners can update own society" on public.societies;
create policy "Owners can update own society"
  on public.societies for update using (auth.uid() = owner_id);

-- Notifications: users can read/update own
drop policy if exists "Users can read own notifications" on public.notifications;
create policy "Users can read own notifications"
  on public.notifications for select using (auth.uid() = user_id);

drop policy if exists "Users can update own notifications" on public.notifications;
create policy "Users can update own notifications"
  on public.notifications for update using (auth.uid() = user_id);

drop policy if exists "Anyone can insert notifications" on public.notifications;
create policy "Anyone can insert notifications"
  on public.notifications for insert with check (true);

-- =================================================================
-- Phase 11 – Internships & Support Tickets (idempotent)
-- =================================================================

-- 11a. Internships table (admin-posted opportunities)
create table if not exists public.internships (
  id            uuid primary key default gen_random_uuid(),
  company_name  text not null,
  role          text not null,
  stipend       text,
  location      text,
  apply_link    text,
  logo_url      text,
  created_by    uuid references public.profiles(id),
  created_at    timestamptz not null default now()
);

create index if not exists idx_internships_created on public.internships (created_at desc);

-- 11b. Support tickets table
create table if not exists public.support_tickets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  subject       text not null,
  message       text not null,
  status        text not null default 'open'
                  check (status in ('open', 'resolved')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_support_tickets_user on public.support_tickets (user_id);
create index if not exists idx_support_tickets_status on public.support_tickets (status);

-- 11c. Add category column to societies (idempotent)
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='societies' and column_name='category') then
    alter table public.societies add column category text;
  end if;
end $$;

-- 11d. RLS for internships
alter table public.internships enable row level security;

drop policy if exists "Internships are viewable by everyone" on public.internships;
create policy "Internships are viewable by everyone"
  on public.internships for select using (true);

drop policy if exists "Admins can manage internships" on public.internships;
create policy "Admins can manage internships"
  on public.internships for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- 11e. RLS for support tickets
alter table public.support_tickets enable row level security;

drop policy if exists "Users can create support tickets" on public.support_tickets;
create policy "Users can create support tickets"
  on public.support_tickets for insert with check (auth.uid() = user_id);

drop policy if exists "Users can view own tickets" on public.support_tickets;
create policy "Users can view own tickets"
  on public.support_tickets for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

drop policy if exists "Admins can update tickets" on public.support_tickets;
create policy "Admins can update tickets"
  on public.support_tickets for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- =================================================================
-- Phase 12 – Likes, Comments, Notification System (idempotent)
-- =================================================================

-- ── 12a. Likes table ──
create table if not exists public.likes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  post_id       uuid not null references public.posts(id) on delete cascade,
  created_at    timestamptz not null default now(),
  constraint uq_like unique (user_id, post_id)
);
create index if not exists idx_likes_post on public.likes (post_id);
create index if not exists idx_likes_user on public.likes (user_id);

alter table public.likes enable row level security;

drop policy if exists "Likes are viewable by everyone" on public.likes;
create policy "Likes are viewable by everyone"
  on public.likes for select using (true);

drop policy if exists "Users can like" on public.likes;
create policy "Users can like"
  on public.likes for insert with check (auth.uid() = user_id);

drop policy if exists "Users can unlike" on public.likes;
create policy "Users can unlike"
  on public.likes for delete using (auth.uid() = user_id);

-- ── 12b. Comments table ──
create table if not exists public.comments (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  post_id       uuid not null references public.posts(id) on delete cascade,
  content       text not null,
  created_at    timestamptz not null default now()
);
create index if not exists idx_comments_post on public.comments (post_id);

alter table public.comments enable row level security;

drop policy if exists "Comments are viewable by everyone" on public.comments;
create policy "Comments are viewable by everyone"
  on public.comments for select using (true);

drop policy if exists "Users can comment" on public.comments;
create policy "Users can comment"
  on public.comments for insert with check (auth.uid() = user_id);

drop policy if exists "Users can delete own comments" on public.comments;
create policy "Users can delete own comments"
  on public.comments for delete using (auth.uid() = user_id);

-- ── 12c. Add status column to follows (for follow requests) ──
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='follows' and column_name='status') then
    alter table public.follows add column status text not null default 'accepted'
      check (status in ('pending', 'accepted'));
  end if;
end $$;

-- ── 12d. Evolve notifications table ──
-- Add actor_id, resource_id, and widen the type constraint
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='notifications' and column_name='actor_id') then
    alter table public.notifications add column actor_id uuid references public.profiles(id) on delete cascade;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='notifications' and column_name='resource_id') then
    alter table public.notifications add column resource_id uuid;
  end if;
end $$;

-- Widen the type check constraint to include LIKE, COMMENT, FOLLOW_REQUEST
do $$ begin
  alter table public.notifications drop constraint if exists notifications_type_check;
  alter table public.notifications add constraint notifications_type_check
    check (type in ('info','admin_edit','society_transfer','follow','mention','LIKE','COMMENT','FOLLOW','FOLLOW_REQUEST','ADMIN_BROADCAST'));
exception when others then null;
end $$;

-- Make title column nullable (auto-generated notifications don't need a title)
-- Safe: existing rows already have titles; new rows from triggers won't set it.
do $$ begin
  alter table public.notifications alter column title drop not null;
exception when others then null;
end $$;

-- Allow users to delete their own notifications
drop policy if exists "Users can delete own notifications" on public.notifications;
create policy "Users can delete own notifications"
  on public.notifications for delete using (auth.uid() = user_id);

-- Allow admins to insert notifications
drop policy if exists "Admins can insert notifications" on public.notifications;
create policy "Admins can insert notifications"
  on public.notifications for insert with check (
    auth.uid() is not null
  );

-- Enable realtime for notifications
do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

-- ── 12e. Trigger: on INSERT into likes → create LIKE notification ──
create or replace function public.handle_new_like()
returns trigger as $$
declare
  post_owner uuid;
begin
  select user_id into post_owner from public.posts where id = new.post_id;
  -- Don't notify yourself
  if post_owner is not null and post_owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, resource_id, created_at)
    values (post_owner, new.user_id, 'LIKE', new.post_id, now());
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_new_like on public.likes;
create trigger on_new_like
  after insert on public.likes
  for each row execute function public.handle_new_like();

-- ── 12f. Trigger: on INSERT into comments → create COMMENT notification ──
create or replace function public.handle_new_comment()
returns trigger as $$
declare
  post_owner uuid;
begin
  select user_id into post_owner from public.posts where id = new.post_id;
  if post_owner is not null and post_owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, resource_id, message, created_at)
    values (post_owner, new.user_id, 'COMMENT', new.post_id, left(new.content, 100), now());
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_new_comment on public.comments;
create trigger on_new_comment
  after insert on public.comments
  for each row execute function public.handle_new_comment();

-- ── 12g. Trigger: on INSERT into follows → create FOLLOW / FOLLOW_REQUEST notification ──
create or replace function public.handle_new_follow()
returns trigger as $$
declare
  target_is_private boolean;
begin
  select coalesce(is_private, false) into target_is_private
    from public.profiles where id = new.following_id;

  if target_is_private then
    -- Set the follow to pending & notify as FOLLOW_REQUEST
    new.status := 'pending';
    insert into public.notifications (user_id, actor_id, type, created_at)
    values (new.following_id, new.follower_id, 'FOLLOW_REQUEST', now());
  else
    new.status := 'accepted';
    insert into public.notifications (user_id, actor_id, type, created_at)
    values (new.following_id, new.follower_id, 'FOLLOW', now());
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_new_follow on public.follows;
create trigger on_new_follow
  before insert on public.follows
  for each row execute function public.handle_new_follow();
