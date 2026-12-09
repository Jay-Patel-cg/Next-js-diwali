import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { FilterSidebar } from "@/components/marketplace/filter-sidebar";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductGrid } from "@/components/shared/product-grid";
import { SearchBar } from "@/components/shared/search-bar";
import { CATEGORY_META, categoryFromSlug, PAGE_SIZE } from "@/lib/constants";
import { getCurrentUserAndProfile, queryListings } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function CategoryListingsPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { category: slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();

  const sp = await searchParams;
  const { user } = await getCurrentUserAndProfile();

  const q = getParam(sp, "q");
  const condition = getParam(sp, "condition");
  const listingType = getParam(sp, "listingType");
  const status = getParam(sp, "status");
  const location = getParam(sp, "location");
  const sort = getParam(sp, "sort") || "newest";
  const minPrice = getParam(sp, "minPrice")
    ? Number(getParam(sp, "minPrice"))
    : undefined;
  const maxPrice = getParam(sp, "maxPrice")
    ? Number(getParam(sp, "maxPrice"))
    : undefined;

  const { listings, total } = await queryListings(
    {
      q,
      category,
      condition,
      listingType,
      status,
      location,
      sort,
      minPrice,
      maxPrice,
      limit: PAGE_SIZE,
    },
    user?.id
  );

  const meta = CATEGORY_META[category];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/marketplace"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-[#C84B31]"
      >
        <ArrowLeft className="h-4 w-4" />
        All Categories
      </Link>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#E7E1D8] bg-white p-6 shadow-[0_1px_2px_rgba(28,25,23,0.03)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900 sm:text-3xl">
            {category}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {meta.description} · {total} {total === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="w-full sm:max-w-sm">
          <SearchBar defaultValue={q || ""} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Suspense fallback={<div className="h-80 rounded-2xl bg-white" />}>
            <FilterSidebar hideCategory />
          </Suspense>
        </div>

        <div className="lg:col-span-9">
          {listings.length > 0 ? (
            <ProductGrid listings={listings} />
          ) : (
            <EmptyState
              title={`No ${category.toLowerCase()} listed yet`}
              description={`Have used ${category.toLowerCase()} lying around in your hostel? Publish a listing in under a minute.`}
              actionLabel={`Sell ${category}`}
              actionHref="/sell"
            />
          )}
        </div>
      </div>
    </div>
  );
}
