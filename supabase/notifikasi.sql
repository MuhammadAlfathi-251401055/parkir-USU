-- Tabel notifikasi petugas
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx
  on public.notifications (user_id, created_at desc);

-- Hak akses
alter table public.notifications enable row level security;

drop policy if exists "notif_select_own" on public.notifications;
create policy "notif_select_own" on public.notifications
  for select using (user_id = auth.uid());

drop policy if exists "notif_delete_own" on public.notifications;
create policy "notif_delete_own" on public.notifications
  for delete using (user_id = auth.uid());

drop policy if exists "notif_insert_admin" on public.notifications;
create policy "notif_insert_admin" on public.notifications
  for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Notifikasi saat data akun petugas diubah
create or replace function public.notify_profile_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  place text;
begin
  if new.role <> 'officer' or auth.uid() is not distinct from new.id then
    return new;
  end if;

  if new.name is distinct from old.name then
    insert into notifications (user_id, title, body)
    values (new.id, 'Nama akun diubah', 'Admin mengubah nama akun Anda menjadi ' || new.name || '.');
  end if;

  if new.username is distinct from old.username then
    insert into notifications (user_id, title, body)
    values (new.id, 'Username diubah', 'Admin mengubah username Anda menjadi ' || new.username || '. Gunakan username baru untuk login.');
  end if;

  if new.parking_id is distinct from old.parking_id then
    select name into place from parking_locations where id = new.parking_id;
    insert into notifications (user_id, title, body)
    values (
      new.id,
      'Lokasi tugas diubah',
      case
        when place is null then 'Lokasi tugas Anda dihapus oleh Admin.'
        else 'Lokasi tugas Anda sekarang ' || place || '.'
      end
    );
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_notify on public.profiles;
create trigger profiles_notify
  after update on public.profiles
  for each row execute function public.notify_profile_change();

-- Notifikasi saat password petugas diganti oleh Admin
create or replace function public.notify_password_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.encrypted_password is distinct from old.encrypted_password
     and auth.uid() is distinct from new.id
     and exists (
       select 1 from profiles where id = new.id and role = 'officer'
     ) then
    insert into notifications (user_id, title, body)
    values (new.id, 'Password diubah', 'Admin mengganti password akun Anda. Gunakan password baru untuk login berikutnya.');
  end if;

  return new;
end;
$$;

drop trigger if exists auth_password_notify on auth.users;
create trigger auth_password_notify
  after update of encrypted_password on auth.users
  for each row execute function public.notify_password_change();

-- Realtime
alter publication supabase_realtime add table public.notifications;
