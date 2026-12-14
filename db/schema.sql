
create table if not exists clothes (
  id text primary key,
  image_url text,
  image_path text,
  color text,
  type text not null,
  is_dirty boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists outfits (
  id text primary key,
  clothes_ids text[] not null,
  name text,
  created_at timestamptz not null default now()
);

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
