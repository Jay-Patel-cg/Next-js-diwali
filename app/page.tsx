import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  PlusCircle,
  Repeat,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryCard } from "@/components/shared/category-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductGrid } from "@/components/shared/product-grid";
import { SearchBar } from "@/components/shared/search-bar";
import { CATEGORIES, CATEGORY_META } from "@/lib/constants";
import {
  getCategoryCounts,
  getCurrentUserAndProfile,
  queryListings,
} from "@/lib/data/marketplace";
import type { ListingCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { user } = await getCurrentUserAndProfile();
  const [{ listings: recentListings }, categoryCounts] = await Promise.all([
    queryListings({ sort: "newest", limit: 12 }, user?.id),
    getCategoryCounts(),
  ]);

  const featuredListings = recentListings.slice(0, 8);
  const newestListings = recentListings.slice(0, 4);

  const popularCategories = [...CATEGORIES]
    .sort((a, b) => (categoryCounts[b] ?? 0) - (categoryCounts[a] ?? 0))
    .slice(0, 4) as ListingCategory[];

  return (
    <div className="space-y-16 pb-10">
      {/* Editorial Studio Hero */}
      <section className="border-b border-[#E7E1D8] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F2D5CD] bg-[#FDF1ED] px-3.5 py-1 text-xs font-medium text-[#9F351F]">
              <Sparkles className="h-3.5 w-3.5 text-[#C84B31]" />
              Curated Campus Student Marketplace
            </div>

            <h1 className="text-4xl font-bold tracking-[-0.03em] text-stone-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              Find great deals on{" "}
              <span className="text-[#C84B31]">campus.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Buy, sell, and exchange things with students in your community.
              From semester textbooks and calculators to hostel furniture and
              bicycles.
            </p>

            <SearchBar size="lg" className="max-w-2xl" />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="rounded-full px-7">
                <Link href="/sell">
                  <PlusCircle className="h-4 w-4" />
                  Sell your item
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full px-7"
              >
                <Link href="/marketplace">
                  Explore all listings
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-medium text-stone-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-green-700" />
                Safe campus meetups
              </span>
              <span className="flex items-center gap-1.5">
                <Repeat className="h-4 w-4 text-[#C84B31]" />
                Sale, Free & Exchange
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-stone-700" />
                Zero listing fees
              </span>
            </div>
          </div>

          {/* Editorial Bento Showcase */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E7E1D8] bg-[#FAF8F5] p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-[#E7E1D8] bg-white p-4.5 shadow-[0_2px_10px_rgba(28,25,23,0.03)]">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5CFC6] bg-[#FDF1ED] text-[#C84B31]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-stone-900">
                    Course Textbooks
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500">
                    Save up to 70% directly from seniors
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E7E1D8] bg-white p-4.5 shadow-[0_2px_10px_rgba(28,25,23,0.03)]">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-green-700">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-stone-900">
                    Free Giveaways
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-500">
                    Pass along desk lamps, kits & notes
                  </p>
                </div>

                <div className="col-span-2 rounded-2xl border border-stone-800 bg-stone-900 p-5 text-stone-50 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F2A694]">
                        Structured Offers
                      </p>
                      <p className="mt-1.5 text-sm font-semibold leading-snug">
                        Negotiate cleanly, reserve items & track enquiries in
                        one workspace
                      </p>
                    </div>
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-800 text-[#F2A694]">
                      <Repeat className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="border-0 bg-stone-800 text-stone-200">
                      ₹ Pricing
                    </Badge>
                    <Badge variant="secondary" className="border-0 bg-stone-800 text-stone-200">
                      QR Share
                    </Badge>
                    <Badge variant="secondary" className="border-0 bg-stone-800 text-stone-200">
                      Real-time Status
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#C84B31]">
              Departments
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-stone-900">
              Browse by Category
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="hidden items-center gap-1 text-sm font-medium text-[#C84B31] hover:text-[#9F351F] sm:inline-flex"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <CategoryCard
              key={category}
              category={category}
              count={categoryCounts[category]}
            />
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E7E1D8] bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)] sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F2D5CD] bg-[#FDF1ED] text-[#C84B31]">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Popular Categories
                </h2>
                <p className="text-xs text-stone-500">
                  Most active student categories on campus right now
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {popularCategories.map((cat) => (
                <Link
                  key={cat}
                  href={`/categories/${CATEGORY_META[cat].slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E7E1D8] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:border-[#F2D5CD] hover:bg-[#FDF1ED] hover:text-[#9F351F]"
                >
                  <span>{cat}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#C84B31]">
                    {categoryCounts[cat] ?? 0}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#C84B31]">
              Curated Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-stone-900">
              Featured Listings
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#C84B31] hover:text-[#9F351F]"
          >
            See all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredListings.length > 0 ? (
          <ProductGrid listings={featuredListings} />
        ) : (
          <EmptyState
            title="No listings posted yet"
            description="Be the first student on campus to list a textbook, gadget, or dorm essential for sale, exchange, or free giveaway."
            actionLabel="Create First Listing"
            actionHref="/sell"
          />
        )}
      </section>

      {/* Recently Added */}
      {newestListings.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-stone-500">
                Just Listed
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-stone-900">
                Recently Added
              </h2>
            </div>
            <Link
              href="/marketplace?sort=newest"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#C84B31] hover:text-[#9F351F]"
            >
              Newest first
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ProductGrid listings={newestListings} />
        </section>
      )}
    </div>
  );
}
