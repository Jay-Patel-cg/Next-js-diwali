import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  MapPin,
  Repeat,
  Sparkles,
  Tag,
} from "lucide-react";
import { EnquiryFormDialog } from "@/components/listing/enquiry-form";
import { ProductGallery } from "@/components/listing/product-gallery";
import { SellerCard } from "@/components/listing/seller-card";
import { ShareListingButton } from "@/components/listing/share-listing-button";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { ProductGrid } from "@/components/shared/product-grid";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORY_META } from "@/lib/constants";
import {
  getCurrentUserAndProfile,
  getListingById,
  getSellerOtherListings,
  getSimilarListings,
} from "@/lib/data/marketplace";
import { formatINR, formatRelativeDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await getCurrentUserAndProfile();
  const listing = await getListingById(id, user?.id);

  if (!listing) {
    notFound();
  }

  const isOwner = user?.id === listing.user_id;

  const [sellerOtherListings, similarListings] = await Promise.all([
    getSellerOtherListings(listing.user_id, listing.id, user?.id),
    getSimilarListings(listing, user?.id),
  ]);

  const statusVariant =
    listing.status === "Available"
      ? "success"
      : listing.status === "Reserved"
      ? "warning"
      : listing.status === "Sold"
      ? "destructive"
      : "muted";

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Link
          href="/marketplace"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-[#C84B31]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <ProductGallery
              images={listing.listing_images}
              title={listing.title}
            />

            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="text-lg font-semibold text-stone-900">
                  Description
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {listing.description}
                </p>

                {listing.listing_type === "Exchange" &&
                  listing.exchange_description && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                        <Repeat className="h-4 w-4" />
                        Looking to Exchange For
                      </div>
                      <p className="mt-1 text-sm text-amber-900/90">
                        {listing.exchange_description}
                      </p>
                    </div>
                  )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardContent className="space-y-5 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusVariant}>{listing.status}</Badge>
                  <Badge
                    variant={
                      listing.listing_type === "Free"
                        ? "success"
                        : listing.listing_type === "Exchange"
                        ? "lavender"
                        : "secondary"
                    }
                  >
                    {listing.listing_type}
                  </Badge>
                  <Link
                    href={`/categories/${CATEGORY_META[listing.category].slug}`}
                  >
                    <Badge variant="outline" className="hover:bg-[#F5F1EB]">
                      <Tag className="h-3 w-3" />
                      {listing.category}
                    </Badge>
                  </Link>
                  {listing.is_sample && (
                    <Badge variant="outline">
                      <Sparkles className="h-3 w-3 text-[#C84B31]" />
                      Sample Listing
                    </Badge>
                  )}
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900">
                    {listing.title}
                  </h1>
                  <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                    {listing.listing_type === "Free" ? (
                      <span className="text-3xl font-bold text-green-700">
                        FREE
                      </span>
                    ) : listing.listing_type === "Exchange" &&
                      Number(listing.price) <= 0 ? (
                      <span className="text-xl font-bold text-amber-800">
                        Open to Exchange
                      </span>
                    ) : (
                      <span className="text-3xl font-bold text-stone-900">
                        {formatINR(listing.price)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E7E1D8] bg-[#FAF8F5] p-3.5 text-xs">
                  <div>
                    <span className="text-stone-400">Condition</span>
                    <p className="mt-0.5 font-semibold text-stone-800">
                      {listing.condition}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-400">Posted</span>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold text-stone-800">
                      <Calendar className="h-3.5 w-3.5 text-stone-400" />
                      {formatRelativeDate(listing.created_at)}
                    </p>
                  </div>
                  {listing.location && (
                    <div className="col-span-2">
                      <span className="text-stone-400">Campus Pickup Spot</span>
                      <p className="mt-0.5 flex items-center gap-1 font-semibold text-stone-800">
                        <MapPin className="h-3.5 w-3.5 text-[#C84B31]" />
                        {listing.location}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {isOwner ? (
                    <Button asChild size="lg" className="w-full">
                      <Link href={`/edit-listing/${listing.id}`}>
                        <Edit3 className="h-4 w-4" />
                        Edit Your Listing
                      </Link>
                    </Button>
                  ) : (
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <EnquiryFormDialog
                        listingId={listing.id}
                        listingTitle={listing.title}
                        listingPrice={Number(listing.price)}
                        listingType={listing.listing_type}
                        listingStatus={listing.status}
                        isOwner={isOwner}
                        isAuthenticated={Boolean(user)}
                        mode="enquiry"
                      />
                      {listing.listing_type === "For Sale" && (
                        <EnquiryFormDialog
                          listingId={listing.id}
                          listingTitle={listing.title}
                          listingPrice={Number(listing.price)}
                          listingType={listing.listing_type}
                          listingStatus={listing.status}
                          isOwner={isOwner}
                          isAuthenticated={Boolean(user)}
                          mode="offer"
                        />
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <FavoriteButton
                      listingId={listing.id}
                      initialFavorited={listing.is_favorited}
                      showLabel
                    />
                    <ShareListingButton
                      listingId={listing.id}
                      title={listing.title}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <SellerCard seller={listing.profiles} />
          </div>
        </div>
      </div>

      {sellerOtherListings.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900">
              More from {listing.profiles?.full_name || "this seller"}
            </h2>
            <Link
              href={`/seller/${listing.user_id}`}
              className="text-sm font-medium text-[#C84B31] hover:underline"
            >
              View profile
            </Link>
          </div>
          <ProductGrid listings={sellerOtherListings} />
        </section>
      )}

      {similarListings.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-stone-900">Similar Listings</h2>
          <ProductGrid listings={similarListings} />
        </section>
      )}
    </div>
  );
}
