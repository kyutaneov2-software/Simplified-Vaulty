-- Vaulty hardening migration. Review, then run in the Supabase SQL editor
-- (or `supabase db push`). Written to be safe to re-run.

-- 1. Price per hour, in integer centavos (5000 = P50.00). NULL means "not set";
--    the checkout function refuses to sell a vault with no price.
alter table public.vaults
    add column if not exists price_per_hour integer
    check (price_per_hour is null or price_per_hour > 0);

-- 2. Every auth user needs a profile row, because rentals.user_id references
--    profiles(id). Without one, the webhook's rental insert fails.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- Backfill people who signed up before the trigger existed.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- 3. A vault can have at most one active rental. This is the database-level
--    backstop behind the webhook's conditional update.
--    NOTE: fails if duplicate active rentals already exist. Fix those first.
create unique index if not exists rentals_one_active_per_vault
    on public.rentals (vault_id)
    where is_active;
