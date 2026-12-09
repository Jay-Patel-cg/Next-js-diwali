-- CampusSwap Initial Database Schema & Row Level Security
-- Run this migration in Supabase SQL Editor or via Supabase CLI.

create extension if not exists "pgcrypto";

-- =========================================================
-- 1. TABLES
-- =========================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  college_name text,
  campus text,
  phone text,
  contact_preference text not null default 'in_app'
    check (contact_preference in ('in_app', 'email', 'phone', 'whatsapp')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 10 and 3000),
  price numeric(10, 2) not null default 0 check (price >= 0),
  category text not null check (
    category in (
      'Books',
      'Electronics',
      'Furniture',
      'Stationery',
      'Clothing',
      'Sports',
      'Accessories',
      'Other'
    )
  ),
  condition text not null check (
    condition in ('Brand New', 'Like New', 'Good', 'Fair')
  ),
  listing_type text not null check (
    listing_type in ('For Sale', 'Free', 'Exchange')
  ),
  exchange_description text,
  location text,
  contact_preference text not null default 'in_app'
    check (contact_preference in ('in_app', 'email', 'phone', 'whatsapp')),
  status text not null default 'Available'
    check (status in ('Available', 'Reserved', 'Sold', 'Inactive')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint favorites_user_listing_unique unique (user_id, listing_id)
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 3 and 1500),
  offer_price numeric(10, 2) check (offer_price is null or offer_price >= 0),
  seller_response text,
  status text not null default 'Pending'
    check (status in ('Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiries_no_self_enquiry check (buyer_id <> seller_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  related_listing_id uuid references public.listings(id) on delete set null,
  related_enquiry_id uuid references public.enquiries(id) on delete set null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 2. INDEXES
-- =========================================================

create index if not exists idx_listings_user_id on public.listings(user_id);
create index if not exists idx_listings_category on public.listings(category);
create index if not exists idx_listings_status on public.listings(status);
create index if not exists idx_listings_type on public.listings(listing_type);
create index if not exists idx_listings_created_at on public.listings(created_at desc);
create index if not exists idx_listings_price on public.listings(price);
create index if not exists idx_listing_images_listing_id on public.listing_images(listing_id, sort_order);
create index if not exists idx_favorites_user_id on public.favorites(user_id);
create index if not exists idx_favorites_listing_id on public.favorites(listing_id);
create index if not exists idx_enquiries_seller_id on public.enquiries(seller_id, status);
create index if not exists idx_enquiries_buyer_id on public.enquiries(buyer_id, status);
create index if not exists idx_enquiries_listing_id on public.enquiries(listing_id);
create index if not exists idx_notifications_user_unread on public.notifications(user_id, is_read, created_at desc);

-- =========================================================
-- 3. UPDATED_AT TRIGGER HELPER
-- =========================================================

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_listings_updated_at on public.listings;
create trigger set_listings_updated_at
  before update on public.listings
  for each row execute function public.handle_updated_at();

drop trigger if exists set_enquiries_updated_at on public.enquiries;
create trigger set_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.handle_updated_at();

-- =========================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =========================================================

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.favorites enable row level security;
alter table public.enquiries enable row level security;
alter table public.notifications enable row level security;

-- Profiles Policies
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Listings Policies
drop policy if exists "Publicly visible listings or owner/interested user" on public.listings;
create policy "Publicly visible listings or owner/interested user"
  on public.listings for select
  using (
    status in ('Available', 'Reserved', 'Sold')
    or auth.uid() = user_id
    or exists (
      select 1 from public.favorites f
      where f.listing_id = listings.id and f.user_id = auth.uid()
    )
    or exists (
      select 1 from public.enquiries e
      where e.listing_id = listings.id and e.buyer_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users can create their own listings" on public.listings;
create policy "Authenticated users can create their own listings"
  on public.listings for insert
  with check (auth.uid() = user_id);

drop policy if exists "Owners can update their own listings" on public.listings;
create policy "Owners can update their own listings"
  on public.listings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Owners can delete their own listings" on public.listings;
create policy "Owners can delete their own listings"
  on public.listings for delete
  using (auth.uid() = user_id);

-- Listing Images Policies
drop policy if exists "Listing images are viewable if listing is viewable" on public.listing_images;
create policy "Listing images are viewable if listing is viewable"
  on public.listing_images for select
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_images.listing_id
        and (
          l.status in ('Available', 'Reserved', 'Sold')
          or l.user_id = auth.uid()
          or exists (
            select 1 from public.favorites f
            where f.listing_id = l.id and f.user_id = auth.uid()
          )
          or exists (
            select 1 from public.enquiries e
            where e.listing_id = l.id and e.buyer_id = auth.uid()
          )
        )
    )
  );

drop policy if exists "Listing owners can insert images" on public.listing_images;
create policy "Listing owners can insert images"
  on public.listing_images for insert
  with check (
    exists (
      select 1 from public.listings l
      where l.id = listing_images.listing_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "Listing owners can update images" on public.listing_images;
create policy "Listing owners can update images"
  on public.listing_images for update
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_images.listing_id and l.user_id = auth.uid()
    )
  );

drop policy if exists "Listing owners can delete images" on public.listing_images;
create policy "Listing owners can delete images"
  on public.listing_images for delete
  using (
    exists (
      select 1 from public.listings l
      where l.id = listing_images.listing_id and l.user_id = auth.uid()
    )
  );

-- Favorites Policies
drop policy if exists "Users can view their own favorites" on public.favorites;
create policy "Users can view their own favorites"
  on public.favorites for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own favorites" on public.favorites;
create policy "Users can add their own favorites"
  on public.favorites for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own favorites" on public.favorites;
create policy "Users can remove their own favorites"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- Enquiries Policies
drop policy if exists "Buyers and sellers can view their own enquiries" on public.enquiries;
create policy "Buyers and sellers can view their own enquiries"
  on public.enquiries for select
  using (auth.uid() = buyer_id or auth.uid() = seller_id);

drop policy if exists "Buyers can create enquiries for other users listings" on public.enquiries;
create policy "Buyers can create enquiries for other users listings"
  on public.enquiries for insert
  with check (
    auth.uid() = buyer_id
    and buyer_id <> seller_id
    and exists (
      select 1 from public.listings l
      where l.id = enquiries.listing_id
        and l.user_id = enquiries.seller_id
        and l.status in ('Available', 'Reserved')
    )
  );

drop policy if exists "Buyers can cancel pending enquiries or sellers can respond" on public.enquiries;
create policy "Buyers can cancel pending enquiries or sellers can respond"
  on public.enquiries for update
  using (auth.uid() = buyer_id or auth.uid() = seller_id)
  with check (auth.uid() = buyer_id or auth.uid() = seller_id);

-- Notifications Policies
drop policy if exists "Users can view their own notifications" on public.notifications;
create policy "Users can view their own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

drop policy if exists "Users can mark their own notifications as read" on public.notifications;
create policy "Users can mark their own notifications as read"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
