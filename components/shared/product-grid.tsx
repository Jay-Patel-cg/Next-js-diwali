import { ProductCard } from "@/components/shared/product-card";
import type { ListingWithDetails } from "@/types/database";

export function ProductGrid({
  listings,
}: {
  listings: ListingWithDetails[];
}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {listings.map((listing) => (
        <ProductCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
