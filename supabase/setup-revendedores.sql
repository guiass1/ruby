-- Execute no SQL Editor do projeto Supabase mfdvcmconbisbnawscdn
-- Ative também Authentication > Providers > Anonymous Sign-Ins.
create extension if not exists pgcrypto;

create table if not exists public.reseller_ads (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 90),
  seller text not null check (char_length(seller) between 1 and 50),
  price numeric(14,2) not null check (price > 0),
  currency text not null check (currency in ('BRL','USD')),
  description text not null check (char_length(description) between 1 and 1200),
  image_path text not null,
  created_at timestamptz not null default now()
);
create index if not exists reseller_ads_created_at_idx on public.reseller_ads (created_at desc);
alter table public.reseller_ads enable row level security;
drop policy if exists "Anyone can view reseller ads" on public.reseller_ads;
create policy "Anyone can view reseller ads" on public.reseller_ads for select using (true);
drop policy if exists "Signed-in anonymous users can publish own ads" on public.reseller_ads;
create policy "Signed-in anonymous users can publish own ads" on public.reseller_ads for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Owners can delete own ads" on public.reseller_ads;
create policy "Owners can delete own ads" on public.reseller_ads for delete to authenticated using (auth.uid() = owner_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reseller-images', 'reseller-images', true, 2097152, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg'];

drop policy if exists "Public can view reseller images" on storage.objects;
create policy "Public can view reseller images" on storage.objects for select using (bucket_id = 'reseller-images');
drop policy if exists "Users can upload own reseller images" on storage.objects;
create policy "Users can upload own reseller images" on storage.objects for insert to authenticated with check (bucket_id = 'reseller-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users can delete own reseller images" on storage.objects;
create policy "Users can delete own reseller images" on storage.objects for delete to authenticated using (bucket_id = 'reseller-images' and (storage.foldername(name))[1] = auth.uid()::text);
