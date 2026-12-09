import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductGrid } from "@/components/shared/product-grid";
import {
  getCurrentUserAndProfile,
  getSavedFavorites,
} from "@/lib/data/marketplace";
import type { ListingWithDetails } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function SavedListingsPage() {
  const { user } = await getCurrentUserAndProfile();
  if (!user) {
    redirect("/login?next=/saved");
  }

  const favorites = await getSavedFavorites(user.id);
  const listings = favorites
    .map((f) => f.listings)
    .filter((l): l is ListingWithDetails => Boolean(l));

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900 sm:text-3xl">
          Saved Listings
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Keep track of items you are interested in and spot availability or
          sold updates automatically.
        </p>
      </div>

      {listings.length > 0 ? (
        <ProductGrid listings={listings} />
      ) : (
        <EmptyState
          icon={Heart}
          title="No saved items yet"
          description="Tap the heart icon on any listing to save it here for easy comparison later."
          actionLabel="Explore Marketplace"
          actionHref="/marketplace"
        />
      )}
    </div>
  );
}
