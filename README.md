# CampusSwap — Student Second-Hand Marketplace

CampusSwap is a full-stack student marketplace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, **React Hook Form + Zod**, and **Supabase** (PostgreSQL, Auth, Storage, and Row Level Security).

Students can buy, sell, exchange, or give away used textbooks, electronics, hostel furniture, stationery, and campus essentials within their student community.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components & Server Actions)
- **Language:** TypeScript
- **Styling & UI:** Tailwind CSS v4, shadcn/ui primitives, Lucide React icons, Sonner toasts
- **Database, Auth & Storage:** Supabase PostgreSQL + Supabase Auth + Supabase Storage (`@supabase/ssr`, `@supabase/supabase-js`)
- **Validation & Forms:** React Hook Form + Zod
- **Sharing & AI:** QRCode generator (`qrcode`) + optional Gemini API description/category assistant (works seamlessly with grounded fallback when `GEMINI_API_KEY` is omitted)

---

## Project Structure

```text
app/
  actions/               # Server actions (listings, favorites, enquiries, notifications, profile)
  api/ai/                # AI description generator & category suggestion endpoints
  auth/callback/         # Supabase PKCE auth callback handler
  categories/[category]/ # Category-filtered marketplace view
  dashboard/             # Overview, My Listings, Enquiries & Offers, Notifications
  edit-listing/[id]/     # Edit listing form (owner-only)
  forgot-password/       # Password recovery request
  login/ & signup/       # Email authentication
  marketplace/           # Browse, search, filter, sort & paginate listings
  marketplace/[id]/      # Product details, gallery, seller card, enquiry/offer, QR share
  profile/               # User profile & contact preference settings
  reset-password/        # Set new password after recovery link
  saved/                 # Saved favorites
  sell/                  # Create new listing with multi-image upload
  seller/[id]/           # Public seller profile
components/
  dashboard/             # Dashboard sidebar, stats cards, listing/enquiry/notification managers
  layout/                # Desktop & mobile Navbar, Footer
  listing/               # ListingForm, ImageUpload, ProductGallery, SellerCard, EnquiryForm, QR Share
  marketplace/           # FilterSidebar
  shared/                # ProductCard, ProductGrid, CategoryCard, SearchBar, FavoriteButton, EmptyState
  ui/                    # Reusable shadcn/ui primitives
lib/
  ai.ts                  # Gemini API integration + grounded deterministic fallback
  constants.ts           # Categories, conditions, statuses, limits
  data/marketplace.ts    # Typed Supabase server data queries
  supabase/              # Client, Server, and Middleware Supabase helpers
  validations.ts         # Shared Zod schemas
supabase/
  migrations/
    0001_initial_schema.sql      # Tables, indexes, updated_at triggers, and RLS policies
    0002_storage_and_triggers.sql # Profile auto-creation, enquiry guards, notification triggers & Storage bucket
  seed.ts                # Development seed script (marks sample items with is_sample = true)
types/
  database.ts            # TypeScript interfaces for database entities
```

---

## Supabase Setup Instructions

### 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Copy your project credentials from **Project Settings → API**:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public` key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `service_role` key (`SUPABASE_SERVICE_ROLE_KEY` — **only** needed locally for running `npm run seed`, never expose in frontend code)

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: enables Gemini-backed description drafting & category suggestion
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

### 3. Run SQL Migrations
In your Supabase Dashboard, open **SQL Editor** and run the two migration files in order:
1. [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)
2. [`supabase/migrations/0002_storage_and_triggers.sql`](supabase/migrations/0002_storage_and_triggers.sql)

This creates:
- Tables: `profiles`, `listings`, `listing_images`, `favorites`, `enquiries`, `notifications`
- Row Level Security (RLS) policies on all tables
- Automatic profile creation trigger on user signup
- Enquiry state-transition guard & database-backed notification triggers
- Public `listing-images` Storage bucket with user-scoped upload/delete policies

### 4. Configure Auth Redirect URLs
In Supabase Dashboard → **Authentication → URL Configuration**:
- Set **Site URL** to `http://localhost:3000` (or your Vercel URL in production)
- Add Redirect URL: `http://localhost:3000/auth/callback`

### 5. Seed Development Sample Data (Optional)
With `SUPABASE_SERVICE_ROLE_KEY` set in `.env.local`, populate 12 realistic campus sample listings (priced in ₹ and clearly labeled `Sample` in the UI):

```bash
npm run seed
```

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, and optionally `GEMINI_API_KEY` in Vercel Environment Variables (do **not** expose `SUPABASE_SERVICE_ROLE_KEY` to client bundles).
4. Add your Vercel production callback URL (`https://your-app.vercel.app/auth/callback`) in Supabase Auth Redirect URLs.
