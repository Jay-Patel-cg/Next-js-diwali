import { notFound } from "next/navigation";
import { Building2, Calendar, MessageCircle, Package } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductGrid } from "@/components/shared/product-grid";
import { CONTACT_PREFERENCES } from "@/lib/constants";
import {
  getCurrentUserAndProfile,
  getPublicSellerProfile,
  getUserFavoriteIds,
} from "@/lib/data/marketplace";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SellerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ seller, listings }, { user }] = await Promise.all([
    getPublicSellerProfile(id),
    getCurrentUserAndProfile(),
  ]);

  if (!seller) {
    notFound();
  }

  const favIds = await getUserFavoriteIds(user?.id);
  const enrichedListings = listings.map((item) => ({
    ...item,
    is_favorited: favIds.has(item.id),
  }));

  const activeListings = enrichedListings.filter(
    (l) => l.status === "Available" || l.status === "Reserved"
  );
  const soldListings = enrichedListings.filter((l) => l.status === "Sold");

  const prefLabel =
    CONTACT_PREFERENCES.find((p) => p.value === seller.contact_preference)
      ?.label ?? "In-app Enquiries";

  const joined = new Date(seller.created_at).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <Card>
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage
                src={seller.avatar_url ?? undefined}
                alt={seller.full_name}
              />
              <AvatarFallback className="text-xl">
                {getInitials(seller.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-stone-900">
                  {seller.full_name || "Campus Student"}
                </h1>
                {seller.is_demo && (
                  <Badge variant="outline">Sample Seller</Badge>
                )}
              </div>
              {(seller.college_name || seller.campus) && (
                <p className="flex items-center gap-1.5 text-sm text-stone-600">
                  <Building2 className="h-4 w-4 text-stone-400" />
                  {[seller.college_name, seller.campus]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-stone-500">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Member since {joined}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" />
                  Prefers {prefLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="rounded-2xl border border-[#F2D5CD] bg-[#FDF1ED] px-5 py-3 text-center">
              <p className="text-2xl font-bold tabular-nums text-[#C84B31]">
                {activeListings.length}
              </p>
              <p className="text-xs text-stone-600">Active</p>
            </div>
            <div className="rounded-2xl border border-green-200 bg-green-50 px-5 py-3 text-center">
              <p className="text-2xl font-bold tabular-nums text-green-700">
                {soldListings.length}
              </p>
              <p className="text-xs text-stone-600">Sold</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-stone-900">Active Listings</h2>
        {activeListings.length > 0 ? (
          <ProductGrid listings={activeListings} />
        ) : (
          <EmptyState
            icon={Package}
            title="No active listings"
            description="This student currently has no active items available."
          />
        )}
      </section>

      {soldListings.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-stone-900">
            Past / Sold Listings
          </h2>
          <ProductGrid listings={soldListings} />
        </section>
      )}
    </div>
  );
}
