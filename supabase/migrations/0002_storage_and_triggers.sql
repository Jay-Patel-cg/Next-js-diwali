-- CampusSwap Triggers, Notifications Automation & Storage Setup

-- =========================================================
-- 1. AUTO-CREATE PROFILE ON AUTH SIGNUP
-- =========================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, college_name, campus, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'college_name',
    new.raw_user_meta_data ->> 'campus',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- 2. ENQUIRY STATE TRANSITION GUARD
-- =========================================================

create or replace function public.validate_enquiry_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor uuid := auth.uid();
begin
  -- Allow service role / admin scripts when auth.uid() is null
  if actor is null then
    return new;
  end if;

  if new.buyer_id <> old.buyer_id or new.seller_id <> old.seller_id or new.listing_id <> old.listing_id then
    raise exception 'Cannot reassign enquiry participants or listing';
  end if;

  if actor = old.buyer_id then
    if old.status <> 'Pending' or new.status <> 'Cancelled' then
      raise exception 'Buyers can only cancel pending enquiries';
    end if;
    if new.seller_response is distinct from old.seller_response then
      raise exception 'Buyers cannot modify seller response';
    end if;
  elsif actor = old.seller_id then
    if new.status not in ('Pending', 'Accepted', 'Rejected', 'Completed') then
      raise exception 'Invalid enquiry status transition for seller';
    end if;
    if new.offer_price is distinct from old.offer_price or new.message is distinct from old.message then
      raise exception 'Sellers cannot alter buyer offer or message';
    end if;
  else
    raise exception 'Unauthorized enquiry modification';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_enquiry_update on public.enquiries;
create trigger guard_enquiry_update
  before update on public.enquiries
  for each row execute function public.validate_enquiry_update();

-- =========================================================
-- 3. DATABASE-BACKED NOTIFICATIONS TRIGGERS
-- =========================================================

create or replace function public.notify_on_new_enquiry()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  listing_title text;
  buyer_name text;
begin
  select title into listing_title from public.listings where id = new.listing_id;
  select coalesce(nullif(full_name, ''), 'A student') into buyer_name from public.profiles where id = new.buyer_id;

  insert into public.notifications (user_id, title, message, related_listing_id, related_enquiry_id)
  values (
    new.seller_id,
    case when new.offer_price is not null then 'New Offer Received' else 'New Enquiry Received' end,
    case
      when new.offer_price is not null then
        buyer_name || ' offered Rs. ' || trim(to_char(new.offer_price, 'FM999999990')) || ' for "' || coalesce(listing_title, 'your listing') || '"'
      else
        buyer_name || ' sent an enquiry about "' || coalesce(listing_title, 'your listing') || '"'
    end,
    new.listing_id,
    new.id
  );

  return new;
end;
$$;

drop trigger if exists trigger_notify_on_new_enquiry on public.enquiries;
create trigger trigger_notify_on_new_enquiry
  after insert on public.enquiries
  for each row execute function public.notify_on_new_enquiry();

create or replace function public.notify_on_enquiry_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  listing_title text;
begin
  if new.status = old.status then
    return new;
  end if;

  select title into listing_title from public.listings where id = new.listing_id;

  if new.status = 'Accepted' then
    insert into public.notifications (user_id, title, message, related_listing_id, related_enquiry_id)
    values (
      new.buyer_id,
      'Offer Accepted!',
      'Your enquiry for "' || coalesce(listing_title, 'a listing') || '" was accepted by the seller.',
      new.listing_id,
      new.id
    );
  elsif new.status = 'Rejected' then
    insert into public.notifications (user_id, title, message, related_listing_id, related_enquiry_id)
    values (
      new.buyer_id,
      'Enquiry Declined',
      'Your enquiry for "' || coalesce(listing_title, 'a listing') || '" was declined by the seller.',
      new.listing_id,
      new.id
    );
  elsif new.status = 'Completed' then
    insert into public.notifications (user_id, title, message, related_listing_id, related_enquiry_id)
    values (
      new.buyer_id,
      'Exchange / Sale Completed',
      'The seller marked your enquiry for "' || coalesce(listing_title, 'a listing') || '" as completed.',
      new.listing_id,
      new.id
    );
  elsif new.status = 'Cancelled' then
    insert into public.notifications (user_id, title, message, related_listing_id, related_enquiry_id)
    values (
      new.seller_id,
      'Enquiry Cancelled',
      'A buyer cancelled their enquiry for "' || coalesce(listing_title, 'your listing') || '".',
      new.listing_id,
      new.id
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trigger_notify_on_enquiry_status_change on public.enquiries;
create trigger trigger_notify_on_enquiry_status_change
  after update on public.enquiries
  for each row execute function public.notify_on_enquiry_status_change();

create or replace function public.notify_on_listing_sold()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'Sold' and old.status <> 'Sold' then
    insert into public.notifications (user_id, title, message, related_listing_id)
    select distinct recipient_id,
      'Listing Marked Sold',
      '"' || new.title || '" has been marked as sold.',
      new.id
    from (
      select buyer_id as recipient_id
      from public.enquiries
      where listing_id = new.id and status in ('Pending', 'Accepted')
      union
      select user_id as recipient_id
      from public.favorites
      where listing_id = new.id
    ) recipients
    where recipient_id <> new.user_id;
  end if;

  return new;
end;
$$;

drop trigger if exists trigger_notify_on_listing_sold on public.listings;
create trigger trigger_notify_on_listing_sold
  after update on public.listings
  for each row execute function public.notify_on_listing_sold();

-- =========================================================
-- 4. SUPABASE STORAGE BUCKET & POLICIES
-- =========================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-images',
  'listing-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view listing images" on storage.objects;
create policy "Public can view listing images"
  on storage.objects for select
  using (bucket_id = 'listing-images');

drop policy if exists "Authenticated users can upload their own folder images" on storage.objects;
create policy "Authenticated users can upload their own folder images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own uploaded images" on storage.objects;
create policy "Users can update their own uploaded images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own uploaded images" on storage.objects;
create policy "Users can delete their own uploaded images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
