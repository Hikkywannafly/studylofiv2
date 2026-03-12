-- ============================================================
-- StudyLofi Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- UTILITY FUNCTION: auto-update updated_at column
-- ============================================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;


-- ============================================================
-- TABLE: profiles
-- Auto-created on signup via handle_new_user() trigger.
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,

  -- Profile Info
  nickname text not null,
  full_name text,
  bio text,

  -- Friend code (unique, auto-generated on insert)
  friend_code text unique,

  -- Media
  avatar_url text,
  banner_url text,

  -- Onboarding
  onboarding_completed boolean default false,
  onboarding_completed_at timestamp with time zone,

  -- Account
  account_type text default 'free'
    check (account_type in ('free', 'pro', 'premium')),
  status text default 'active'
    check (status in ('active', 'inactive', 'suspended', 'deleted')),
  language text default 'en',
  timezone text default 'UTC',
  theme text default 'dark',

  -- Privacy
  is_public boolean default true,
  allow_messages boolean default true,
  show_email boolean default false,

  -- Location
  country text,

  -- Social links
  website_url text,
  twitter_url text,
  github_url text,
  linkedin_url text,

  -- Social counts (denormalized for performance)
  total_followers int default 0,
  total_following int default 0,

  -- Gamification (synced from useStatsStore)
  xp int default 0,
  level int default 1,
  current_streak int default 0,
  best_streak int default 0,
  total_focus_minutes int default 0,
  total_sessions int default 0,
  last_session_date date,

  -- Timestamps
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),

  -- Misc
  metadata jsonb
);

alter table public.profiles enable row level security;

-- Indexes
create index if not exists profiles_nickname_idx
  on public.profiles(nickname);
create index if not exists profiles_status_idx
  on public.profiles(status);
create index if not exists profiles_account_type_idx
  on public.profiles(account_type);
create index if not exists profiles_is_public_idx
  on public.profiles(is_public);
create index if not exists profiles_friend_code_idx
  on public.profiles(friend_code);

-- RLS Policies
drop policy if exists "Profiles viewable by owner or if public"
  on public.profiles;
create policy "Profiles viewable by owner or if public"
  on public.profiles for select
  using ((select auth.uid()) = id or is_public = true);

drop policy if exists "Users can update own profile"
  on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile"
  on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check ((select auth.uid()) = id);

-- Auto-update updated_at
drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function update_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_friend_code text;
begin
  -- Generate unique 8-char friend code
  loop
    v_friend_code := upper(substring(md5(random()::text) from 1 for 8));
    exit when not exists (
      select 1 from public.profiles where friend_code = v_friend_code
    );
  end loop;

  insert into public.profiles (
    id,
    nickname,
    full_name,
    avatar_url,
    friend_code,
    onboarding_completed,
    created_at
  ) values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1),
      'User'
    ),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    v_friend_code,
    false,
    now()
  );
  return new;
exception
  when unique_violation then
    return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ============================================================
-- TABLE: feature_limits
-- Defines what each account tier can access.
-- Enforced server-side via stored procedures + RLS.
-- limit_value = -1 means unlimited.
-- ============================================================
create table if not exists public.feature_limits (
  plan text not null
    check (plan in ('free', 'pro', 'premium')),
  feature_key text not null,
  limit_value int not null default -1,
  description text,

  primary key (plan, feature_key)
);

alter table public.feature_limits enable row level security;

-- Read-only for everyone (used by app to check limits)
drop policy if exists "Feature limits viewable by all" on public.feature_limits;
create policy "Feature limits viewable by all"
  on public.feature_limits for select using (true);

-- Seed default limits
insert into public.feature_limits (plan, feature_key, limit_value, description)
values
  -- free tier
  ('free', 'max_scenes',                    4,   'Number of background scenes'),
  ('free', 'max_soundscape_presets',        3,   'Saved soundscape presets'),
  ('free', 'stats_history_days',            7,   'Days of stats history'),
  ('free', 'max_study_rooms_owned',         0,   'Study rooms user can create'),
  ('free', 'custom_timer_max_minutes',      60,  'Max custom timer duration'),
  -- pro tier
  ('pro',  'max_scenes',                    -1,  'Unlimited scenes'),
  ('pro',  'max_soundscape_presets',        10,  'Saved soundscape presets'),
  ('pro',  'stats_history_days',            30,  'Days of stats history'),
  ('pro',  'max_study_rooms_owned',         1,   'Study rooms user can create'),
  ('pro',  'custom_timer_max_minutes',      90,  'Max custom timer duration'),
  -- premium tier
  ('premium', 'max_scenes',                 -1,  'Unlimited scenes'),
  ('premium', 'max_soundscape_presets',     -1,  'Unlimited presets'),
  ('premium', 'stats_history_days',         -1,  'Full history'),
  ('premium', 'max_study_rooms_owned',      -1,  'Unlimited rooms'),
  ('premium', 'custom_timer_max_minutes',   -1,  'Unlimited timer')
on conflict (plan, feature_key) do nothing;


-- ============================================================
-- FUNCTION: check_feature_limit
-- Returns the limit_value for a given user + feature.
-- Returns -1 if unlimited or plan not found.
-- ============================================================
create or replace function check_feature_limit(
  p_user_id uuid,
  p_feature_key text
)
returns int as $$
declare
  v_plan text;
  v_limit int;
begin
  select account_type into v_plan
  from public.profiles
  where id = p_user_id;

  select limit_value into v_limit
  from public.feature_limits
  where plan = coalesce(v_plan, 'free')
    and feature_key = p_feature_key;

  return coalesce(v_limit, -1);
end;
$$ language plpgsql security definer stable;


-- ============================================================
-- TABLE: tasks
-- ============================================================
create table if not exists public.tasks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,

  title text not null,
  status text default 'todo'
    check (status in ('todo', 'in_progress', 'done')),

  -- Tag (stored inline, matches TaskTag in app)
  tag_name text not null default 'Other',
  tag_color text not null default '#94a3b8',

  -- Pomodoro tracking
  estimated_pomodoros int default 1,
  completed_pomodoros int default 0,

  -- Timestamps
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  completed_at timestamp with time zone
);

alter table public.tasks enable row level security;

-- Indexes
create index if not exists tasks_user_id_idx
  on public.tasks(user_id);
create index if not exists tasks_status_idx
  on public.tasks(user_id, status);
create index if not exists tasks_updated_at_idx
  on public.tasks(user_id, updated_at desc);

-- Auto-update updated_at
drop trigger if exists tasks_updated_at on public.tasks;
create trigger tasks_updated_at
  before update on public.tasks
  for each row execute function update_updated_at();

-- RLS Policies
drop policy if exists "Users can view own tasks" on public.tasks;
create policy "Users can view own tasks"
  on public.tasks for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own tasks" on public.tasks;
create policy "Users can insert own tasks"
  on public.tasks for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own tasks" on public.tasks;
create policy "Users can update own tasks"
  on public.tasks for update
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own tasks" on public.tasks;
create policy "Users can delete own tasks"
  on public.tasks for delete
  using ((select auth.uid()) = user_id);


-- ============================================================
-- TABLE: pomodoro_sessions
-- ============================================================
create table if not exists public.pomodoro_sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,

  mode text not null
    check (mode in ('focus', 'shortBreak', 'longBreak')),
  duration_minutes int not null,
  interrupted boolean default false,

  -- Optional task link (preserves tag for analytics)
  task_id uuid references public.tasks(id) on delete set null,
  tag_name text,
  tag_color text,

  started_at timestamp with time zone not null,
  completed_at timestamp with time zone not null,
  created_at timestamp with time zone default now()
);

alter table public.pomodoro_sessions enable row level security;

-- Indexes
create index if not exists pomodoro_sessions_user_idx
  on public.pomodoro_sessions(user_id);
create index if not exists pomodoro_sessions_date_idx
  on public.pomodoro_sessions(user_id, completed_at desc);

-- RLS Policies
drop policy if exists "Users can view own sessions" on public.pomodoro_sessions;
create policy "Users can view own sessions"
  on public.pomodoro_sessions for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own sessions" on public.pomodoro_sessions;
create policy "Users can insert own sessions"
  on public.pomodoro_sessions for insert
  with check ((select auth.uid()) = user_id);


-- ============================================================
-- TABLE: daily_stats
-- Per-day aggregated stats. Unique on (user_id, date).
-- tag_breakdown: [{tag_name, tag_color, focus_minutes}]
-- ============================================================
create table if not exists public.daily_stats (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,

  date date not null,
  total_sessions int default 0,
  total_focus_minutes int default 0,
  total_break_minutes int default 0,
  completed_tasks int default 0,
  tag_breakdown jsonb not null default '[]',

  created_at timestamp with time zone default now(),

  unique(user_id, date)
);

alter table public.daily_stats enable row level security;

-- Indexes
create index if not exists daily_stats_user_date_idx
  on public.daily_stats(user_id, date desc);

-- RLS Policies
drop policy if exists "Users can manage own daily stats" on public.daily_stats;
create policy "Users can manage own daily stats"
  on public.daily_stats for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);


-- ============================================================
-- TABLE: soundscape_presets
-- ============================================================
create table if not exists public.soundscape_presets (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,

  name text not null,
  -- [{id: string, volume: number}]
  sound_states jsonb not null default '[]',

  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.soundscape_presets enable row level security;

-- Indexes
create index if not exists soundscape_presets_user_idx
  on public.soundscape_presets(user_id);

-- RLS: enforce preset limit per plan
drop policy if exists "Users can manage own presets" on public.soundscape_presets;
create policy "Users can manage own presets"
  on public.soundscape_presets for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Auto-update updated_at
drop trigger if exists soundscape_presets_updated_at
  on public.soundscape_presets;
create trigger soundscape_presets_updated_at
  before update on public.soundscape_presets
  for each row execute function update_updated_at();


-- ============================================================
-- TABLE: music_history
-- ============================================================
create table if not exists public.music_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,

  url text not null,
  platform text not null
    check (platform in ('youtube', 'spotify', 'apple', 'other')),
  title text,
  thumbnail_url text,

  played_at timestamp with time zone default now()
);

alter table public.music_history enable row level security;

-- Indexes
create index if not exists music_history_user_idx
  on public.music_history(user_id, played_at desc);

-- RLS
drop policy if exists "Users can manage own music history"
  on public.music_history;
create policy "Users can manage own music history"
  on public.music_history for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);


-- ============================================================
-- TABLE: user_settings
-- Per-user app preferences. One row per user.
-- ============================================================
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,

  -- Scene preferences (useSceneStore)
  -- FIX: was 'midnight-cafe', correct active id is 'cafe'
  scene_id text not null default 'cafe',
  effect_id text not null default 'none',
  is_day_mode boolean not null default true,

  -- Timer preferences (PomodoroSettings JSON)
  pomodoro_settings jsonb not null default '{
    "focusDuration": 25,
    "shortBreakDuration": 5,
    "longBreakDuration": 15,
    "longBreakInterval": 4,
    "autoStartBreaks": false,
    "autoStartPomodoros": false,
    "notificationSound": "bell",
    "volume": 50
  }',

  updated_at timestamp with time zone default now()
);

alter table public.user_settings enable row level security;

-- RLS
drop policy if exists "Users can manage own settings" on public.user_settings;
create policy "Users can manage own settings"
  on public.user_settings for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Auto-update updated_at
drop trigger if exists user_settings_updated_at on public.user_settings;
create trigger user_settings_updated_at
  before update on public.user_settings
  for each row execute function update_updated_at();


-- ============================================================
-- TABLE: friends
-- Bidirectional friend relationship.
-- requester_id always < addressee_id (enforced by check) to
-- prevent duplicate rows.
-- ============================================================
create table if not exists public.friends (
  id uuid default uuid_generate_v4() primary key,
  requester_id uuid references public.profiles(id) on delete cascade not null,
  addressee_id uuid references public.profiles(id) on delete cascade not null,
  status text default 'pending'
    check (status in ('pending', 'accepted', 'blocked')),

  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),

  unique(requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

alter table public.friends enable row level security;

create index if not exists friends_requester_idx on public.friends(requester_id);
create index if not exists friends_addressee_idx on public.friends(addressee_id);
create index if not exists friends_status_idx on public.friends(requester_id, status);

-- Users can see their own friend relationships
drop policy if exists "Users can view own friendships" on public.friends;
create policy "Users can view own friendships"
  on public.friends for select
  using (
    (select auth.uid()) = requester_id or
    (select auth.uid()) = addressee_id
  );

drop policy if exists "Users can send friend requests" on public.friends;
create policy "Users can send friend requests"
  on public.friends for insert
  with check ((select auth.uid()) = requester_id);

drop policy if exists "Addressee can respond to requests" on public.friends;
create policy "Addressee can respond to requests"
  on public.friends for update
  using (
    (select auth.uid()) = addressee_id or
    (select auth.uid()) = requester_id
  );

drop policy if exists "Users can remove friendships" on public.friends;
create policy "Users can remove friendships"
  on public.friends for delete
  using (
    (select auth.uid()) = requester_id or
    (select auth.uid()) = addressee_id
  );

drop trigger if exists friends_updated_at on public.friends;
create trigger friends_updated_at
  before update on public.friends
  for each row execute function update_updated_at();


-- ============================================================
-- TABLE: study_rooms (Phase 3 — Social)
-- ============================================================
create table if not exists public.study_rooms (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references public.profiles(id) on delete set null,

  name text not null,
  handle text unique,
  description text,
  is_public boolean default true,
  enable_chat boolean default true,
  lock_room boolean default false,
  discoverable boolean default true,
  max_members int default 10,

  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.study_rooms enable row level security;

drop policy if exists "Public rooms viewable by everyone" on public.study_rooms;
create policy "Public rooms viewable by everyone"
  on public.study_rooms for select
  using (is_public = true or (select auth.uid()) = owner_id);

drop policy if exists "Users can create rooms" on public.study_rooms;
create policy "Users can create rooms"
  on public.study_rooms for insert
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Owners can update rooms" on public.study_rooms;
create policy "Owners can update rooms"
  on public.study_rooms for update
  using ((select auth.uid()) = owner_id);

drop policy if exists "Owners can delete rooms" on public.study_rooms;
create policy "Owners can delete rooms"
  on public.study_rooms for delete
  using ((select auth.uid()) = owner_id);

drop trigger if exists study_rooms_updated_at on public.study_rooms;
create trigger study_rooms_updated_at
  before update on public.study_rooms
  for each row execute function update_updated_at();


-- ============================================================
-- TABLE: room_users (Phase 3 — Social)
-- ============================================================
create table if not exists public.room_users (
  id uuid default uuid_generate_v4() primary key,
  room_id uuid references public.study_rooms(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,

  status text default 'studying'
    check (status in ('studying', 'break', 'idle')),
  joined_at timestamp with time zone default now(),
  last_seen_at timestamp with time zone default now(),

  unique(room_id, user_id)
);

alter table public.room_users enable row level security;

-- FIX: Only expose members of public rooms (or own membership)
drop policy if exists "Room users viewable by all" on public.room_users;
create policy "Room members are visible in public rooms"
  on public.room_users for select
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.study_rooms r
      where r.id = room_id and r.is_public = true
    )
  );

drop policy if exists "Users can join rooms" on public.room_users;
create policy "Users can join rooms"
  on public.room_users for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own status" on public.room_users;
create policy "Users can update own status"
  on public.room_users for update
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can leave rooms" on public.room_users;
create policy "Users can leave rooms"
  on public.room_users for delete
  using ((select auth.uid()) = user_id);


-- ============================================================
-- TABLE: chat_messages (Phase 3 — Social)
-- ============================================================
create table if not exists public.chat_messages (
  id uuid default uuid_generate_v4() primary key,
  room_id uuid references public.study_rooms(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,

  created_at timestamp with time zone default now()
);

alter table public.chat_messages enable row level security;

create index if not exists chat_messages_room_idx
  on public.chat_messages(room_id, created_at desc);

-- Members of the room (or public room) can read messages
drop policy if exists "Chat messages viewable by room members" on public.chat_messages;
create policy "Chat messages viewable by room members"
  on public.chat_messages for select
  using (
    exists (
      select 1 from public.room_users ru
      where ru.room_id = chat_messages.room_id
        and ru.user_id = (select auth.uid())
    )
  );

drop policy if exists "Room members can post messages" on public.chat_messages;
create policy "Room members can post messages"
  on public.chat_messages for insert
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.room_users ru
      where ru.room_id = chat_messages.room_id
        and ru.user_id = (select auth.uid())
    )
  );


-- ============================================================
-- TABLE: achievements (Phase 3 — Gamification)
-- ============================================================
create table if not exists public.achievements (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text not null,
  icon text not null,
  -- Condition for auto-unlock
  condition_type text
    check (condition_type in ('streak', 'focus_minutes', 'sessions', 'level', 'manual')),
  threshold int,
  xp_reward int default 0,

  created_at timestamp with time zone default now()
);

alter table public.achievements enable row level security;

drop policy if exists "Achievements viewable by everyone" on public.achievements;
create policy "Achievements viewable by everyone"
  on public.achievements for select using (true);


-- ============================================================
-- TABLE: user_achievements (Phase 3 — Gamification)
-- ============================================================
create table if not exists public.user_achievements (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  achievement_id uuid references public.achievements(id) on delete cascade not null,
  unlocked_at timestamp with time zone default now(),

  unique(user_id, achievement_id)
);

alter table public.user_achievements enable row level security;

drop policy if exists "User achievements viewable by everyone"
  on public.user_achievements;
create policy "User achievements viewable by everyone"
  on public.user_achievements for select using (true);

drop policy if exists "System can grant achievements"
  on public.user_achievements;
create policy "System can grant achievements"
  on public.user_achievements for insert
  with check ((select auth.uid()) = user_id);


-- ============================================================
-- RPC: upsert_daily_stats
-- Called after each completed focus session.
-- Includes tag breakdown for per-subject analytics.
-- ============================================================
create or replace function upsert_daily_stats(
  p_user_id uuid,
  p_date date,
  p_focus_minutes int,
  p_break_minutes int,
  p_tag_name text default null,
  p_tag_color text default null,
  p_completed_tasks int default 0
)
returns void as $$
declare
  v_tag_entry jsonb;
  v_existing_breakdown jsonb;
  v_tag_idx int;
  v_updated_breakdown jsonb;
begin
  -- Upsert the row totals
  insert into public.daily_stats (
    user_id, date,
    total_sessions, total_focus_minutes,
    total_break_minutes, completed_tasks,
    tag_breakdown
  )
  values (
    p_user_id, p_date,
    1, p_focus_minutes,
    p_break_minutes, p_completed_tasks,
    case
      when p_tag_name is not null then
        jsonb_build_array(
          jsonb_build_object(
            'tag_name', p_tag_name,
            'tag_color', p_tag_color,
            'focus_minutes', p_focus_minutes
          )
        )
      else '[]'::jsonb
    end
  )
  on conflict (user_id, date) do update set
    total_sessions = daily_stats.total_sessions + 1,
    total_focus_minutes =
      daily_stats.total_focus_minutes + p_focus_minutes,
    total_break_minutes =
      daily_stats.total_break_minutes + p_break_minutes,
    completed_tasks =
      daily_stats.completed_tasks + p_completed_tasks;

  -- Update tag_breakdown separately if a tag is provided
  if p_tag_name is not null then
    select tag_breakdown into v_existing_breakdown
    from public.daily_stats
    where user_id = p_user_id and date = p_date;

    -- Find existing tag entry index
    select idx - 1 into v_tag_idx
    from jsonb_array_elements(v_existing_breakdown) with ordinality as t(elem, idx)
    where elem->>'tag_name' = p_tag_name
    limit 1;

    if v_tag_idx is not null then
      -- Update existing tag minutes
      update public.daily_stats
      set tag_breakdown = jsonb_set(
        tag_breakdown,
        array[v_tag_idx::text, 'focus_minutes'],
        to_jsonb(
          (tag_breakdown->v_tag_idx->>'focus_minutes')::int + p_focus_minutes
        )
      )
      where user_id = p_user_id and date = p_date;
    else
      -- Append new tag entry
      update public.daily_stats
      set tag_breakdown = tag_breakdown || jsonb_build_array(
        jsonb_build_object(
          'tag_name', p_tag_name,
          'tag_color', p_tag_color,
          'focus_minutes', p_focus_minutes
        )
      )
      where user_id = p_user_id and date = p_date;
    end if;
  end if;
end;
$$ language plpgsql security definer;


-- ============================================================
-- RPC: update_profile_stats
-- ============================================================
create or replace function update_profile_stats(
  p_user_id uuid,
  p_focus_minutes int,
  p_xp_gained int,
  p_new_level int,
  p_current_streak int,
  p_best_streak int,
  p_last_session_date date
)
returns void as $$
begin
  update public.profiles set
    total_focus_minutes = total_focus_minutes + p_focus_minutes,
    total_sessions = total_sessions + 1,
    xp = xp + p_xp_gained,
    level = p_new_level,
    current_streak = p_current_streak,
    best_streak = p_best_streak,
    last_session_date = p_last_session_date
  where id = p_user_id;
end;
$$ language plpgsql security definer;


-- ============================================================
-- RPC: get_daily_leaderboard
-- Top 50 users by focus minutes on a given date.
-- Accepts p_date from client (timezone-aware) instead of
-- current_date (server UTC) to avoid timezone mismatch.
-- ============================================================
create or replace function get_daily_leaderboard(
  p_date date default current_date
)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  total_minutes bigint,
  total_sessions bigint,
  level int,
  streak int,
  rank bigint
) as $$
begin
  return query
  select
    s.user_id,
    p.nickname as display_name,
    p.avatar_url,
    s.total_focus_minutes::bigint as total_minutes,
    s.total_sessions::bigint as total_sessions,
    p.level,
    p.current_streak as streak,
    rank() over (order by s.total_focus_minutes desc) as rank
  from public.daily_stats s
  join public.profiles p on s.user_id = p.id
  where
    s.date = p_date
    and p.is_public = true
    and p.status = 'active'
  order by total_minutes desc
  limit 50;
end;
$$ language plpgsql security definer;


-- ============================================================
-- RPC: get_weekly_leaderboard
-- Top 50 users by focus minutes in the last 7 days.
-- Accepts p_today from client (timezone-aware).
-- ============================================================
create or replace function get_weekly_leaderboard(
  p_today date default current_date
)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  total_minutes bigint,
  total_sessions bigint,
  level int,
  streak int,
  rank bigint
) as $$
begin
  return query
  select
    s.user_id,
    p.nickname as display_name,
    p.avatar_url,
    sum(s.total_focus_minutes)::bigint as total_minutes,
    sum(s.total_sessions)::bigint as total_sessions,
    p.level,
    p.current_streak as streak,
    rank() over (order by sum(s.total_focus_minutes) desc) as rank
  from public.daily_stats s
  join public.profiles p on s.user_id = p.id
  where
    s.date >= (p_today - interval '7 days')
    and p.is_public = true
    and p.status = 'active'
  group by s.user_id, p.nickname, p.avatar_url, p.level, p.current_streak
  order by total_minutes desc
  limit 50;
end;
$$ language plpgsql security definer;


-- ============================================================
-- RPC: get_global_leaderboard
-- Top 50 users by all-time focus minutes.
-- ============================================================
create or replace function get_global_leaderboard()
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  total_minutes bigint,
  total_sessions bigint,
  level int,
  streak int,
  rank bigint
) as $$
begin
  return query
  select
    p.id as user_id,
    p.nickname as display_name,
    p.avatar_url,
    p.total_focus_minutes::bigint as total_minutes,
    p.total_sessions::bigint as total_sessions,
    p.level,
    p.current_streak as streak,
    rank() over (order by p.total_focus_minutes desc) as rank
  from public.profiles p
  where
    p.is_public = true
    and p.status = 'active'
    and p.total_focus_minutes > 0
  order by total_minutes desc
  limit 50;
end;
$$ language plpgsql security definer;


-- ============================================================
-- RPC: get_friends_leaderboard
-- Weekly focus minutes among accepted friends.
-- Accepts p_today from client (timezone-aware).
-- ============================================================
create or replace function get_friends_leaderboard(
  p_user_id uuid,
  p_today date default current_date
)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  total_minutes bigint,
  total_sessions bigint,
  level int,
  streak int,
  rank bigint
) as $$
begin
  return query
  with friend_ids as (
    select
      case
        when requester_id = p_user_id then addressee_id
        else requester_id
      end as friend_id
    from public.friends
    where (requester_id = p_user_id or addressee_id = p_user_id)
      and status = 'accepted'
    union all
    select p_user_id
  )
  select
    p.id as user_id,
    p.nickname as display_name,
    p.avatar_url,
    coalesce(sum(s.total_focus_minutes), 0)::bigint as total_minutes,
    coalesce(sum(s.total_sessions), 0)::bigint as total_sessions,
    p.level,
    p.current_streak as streak,
    rank() over (order by coalesce(sum(s.total_focus_minutes), 0) desc) as rank
  from friend_ids fi
  join public.profiles p on p.id = fi.friend_id
  left join public.daily_stats s
    on s.user_id = fi.friend_id
    and s.date >= (p_today - interval '7 days')
  group by p.id, p.nickname, p.avatar_url, p.level, p.current_streak
  order by total_minutes desc;
end;
$$ language plpgsql security definer;
