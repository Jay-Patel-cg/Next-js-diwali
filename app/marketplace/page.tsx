import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterSidebar } from "@/components/marketplace/filter-sidebar";
import { ProductGrid } from "@/components/shared/product-grid";
import { SearchBar } from "@/components/shared/search-bar";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE } from "@/lib/constants";
import { getCurrentUserAndProfile, queryListings } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

interface MarketplacePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function MarketplacePage({
  searchParams,
}: MarketplacePageProps) {
  const params = await searchParams;
  const { user } = await getCurrentUserAndProfile();

  const q = getParam(params, "q");
  const category = getParam(params, "category");
  const condition = getParam(params, "condition");
  const listingType = getParam(params, "listingType");
  const status = getParam(params, "status");
  const location = getParam(params, "location");
  const sort = getParam(params, "sort") || "newest";
  const minPriceStr = getParam(params, "minPrice");
  const maxPriceStr = getParam(params, "maxPrice");
  const page = Math.max(1, Number(getParam(params, "page") || "1") || 1);

  const minPrice = minPriceStr ? Number(minPriceStr) : undefined;
  const maxPrice = maxPriceStr ? Number(maxPriceStr) : undefined;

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
      page,
      limit: PAGE_SIZE,
    },
    user?.id
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const buildPageHref = (targetPage: number) => {
    const nextParams = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      const str = Array.isArray(val) ? val[0] : val;
      if (str && key !== "page") nextParams.set(key, str);
    }
    if (targetPage > 1) nextParams.set("page", String(targetPage));
    const qs = nextParams.toString();
    return `/marketplace${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900 sm:text-3xl">
            Campus Marketplace
          </h1>
          <p className="mt-1 text-sm text-stone-500 tabular-nums">
            Showing {listings.length} of {total}{" "}
            {total === 1 ? "listing" : "listings"}
          </p>
        </div>

        <div className="w-full sm:max-w-md">
          <SearchBar defaultValue={q || ""} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Suspense fallback={<div className="h-96 rounded-2xl bg-white" />}>
            <FilterSidebar />
          </Suspense>
        </div>

        <div className="space-y-6 lg:col-span-9">
          {listings.length > 0 ? (
            <>
              <ProductGrid listings={listings} />

              {totalPages > 1 && (
                <div className="flex items-center justify-between rounded-2xl border border-[#E7E1D8] bg-white px-4 py-3">
                  <p className="text-xs text-stone-500 tabular-nums">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      asChild={page > 1}
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                    >
                      {page > 1 ? (
                        <Link href={buildPageHref(page - 1)}>
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </Link>
                      ) : (
                        <span>
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </span>
                      )}
                    </Button>
                    <Button
                      asChild={page < totalPages}
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                    >
                      {page < totalPages ? (
                        <Link href={buildPageHref(page + 1)}>
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <span>
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={SlidersHorizontal}
              title="No matching listings found"
              description="Try clearing a few filters, searching with broader keywords, or post the first listing in this category."
              actionLabel="Clear Filters"
              actionHref="/marketplace"
            />
          )}
        </div>
      </div>
    </div>
  );
}
