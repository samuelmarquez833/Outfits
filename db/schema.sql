
create table if not exists clothes (
  id text primary key,
  image_url text not null,
  image_path text,
  color text,
  type text not null,
  subcategory_id text,
  is_dirty boolean not null default false,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id)
);

create table if not exists outfits (
  id text primary key,
  clothes_ids text[] not null,
  name text,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id)
);

create table if not exists subcategories (
  id text primary key,
  type text not null,
  name text not null,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users(id)
);

create index if not exists idx_clothes_user on clothes(user_id);
create index if not exists idx_outfits_user on outfits(user_id);
create index if not exists idx_subcategories_user on subcategories(user_id);

-- RLS on + policies below: cada usuario solo ve/toca sus propias filas.
alter table clothes enable row level security;
alter table outfits enable row level security;
alter table subcategories enable row level security;

-- Storage bucket for the photos. Public read so <img src> works directly.
insert into storage.buckets (id, name, public)
values ('clothes', 'clothes', true)
on conflict (id) do nothing;


-- Policies
create policy "clothes_select_own"
on clothes
for select
using (user_id = auth.uid());

create policy "clothes_insert_own"
on clothes
for insert
with check (user_id = auth.uid());

create policy "clothes_update_own"
on clothes
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "clothes_delete_own"
on clothes
for delete
using (user_id = auth.uid());

create policy "outfits_select_own"
on outfits
for select
using (user_id = auth.uid());

create policy "outfits_insert_own"
on outfits
for insert
with check (user_id = auth.uid());

create policy "outfits_update_own"
on outfits
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "outfits_delete_own"
on outfits
for delete
using (user_id = auth.uid());

create policy "subcategories_select_own"
on subcategories
for select
using (user_id = auth.uid());

create policy "subcategories_insert_own"
on subcategories
for insert
with check (user_id = auth.uid());

create policy "subcategories_update_own"
on subcategories
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "subcategories_delete_own"
on subcategories
for delete
using (user_id = auth.uid());


-- Trigger: al borrar prenda, quitar su id de `outfits.clothes_ids`.
-- No hay FK posible sobre columna array, así que el "cascade" se hace a mano.
create or replace function remove_deleted_garment_from_outfits()
returns trigger
language plpgsql
security definer
as $$
begin
  update outfits
  set clothes_ids = array_remove(clothes_ids, old.id)
  where old.id = any(clothes_ids);
  return old;
end;
$$;

drop trigger if exists trg_clothes_delete_cleanup on clothes;
create trigger trg_clothes_delete_cleanup
after delete on clothes
for each row
execute function remove_deleted_garment_from_outfits();
