import Link from "next/link";
import Image from "next/image";
import { MapPin, Repeat, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { cn, formatINR, formatRelativeDate, getInitials } from "@/lib/utils";
import type {
  ListingStatus,
  ListingType,
  ListingWithDetails,
} from "@/types/database";

const TYPE_BADGE: Record<
  ListingType,
  { label: string; variant: "secondary" | "success" | "lavender" }
> = {
  "For Sale": { label: "For Sale", variant: "secondary" },
  Free: { label: "Free", variant: "success" },
  Exchange: { label: "Exchange", variant: "lavender" },
};

const STATUS_BADGE: Record<
  ListingStatus,
  { label: string; className: string }
> = {
  Available: {
    label: "Available",
    className: "bg-green-50 text-green-800 border-green-200",
  },
  Reserved: {
    label: "Reserved",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Sold: {
    label: "Sold",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  Inactive: {
    label: "Inactive",
    className: "bg-stone-100 text-stone-600 border-stone-200",
  },
};

export function ProductCard({ listing }: { listing: ListingWithDetails }) {
  const coverImage = listing.listing_images?.[0]?.image_url;
  const typeMeta = TYPE_BADGE[listing.listing_type];
  const statusMeta = STATUS_BADGE[listing.status];
  const sellerName = listing.profiles?.full_name || "Campus Student";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E7E1D8] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.03)] transition-all duration-200 hover:-translate-y-1 hover:border-[#D6CEC2] hover:shadow-[0_14px_32px_rgba(28,25,23,0.08)]">
      <Link
        href={`/marketplace/${listing.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F1EB]"
      >
        {coverImage ? (
          <Image
            src={coverImage}
            alt={listing.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-transform duration-300 group-hover:scale-105",
              listing.status === "Sold" && "opacity-70 grayscale-[35%]"
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4EFE8] text-stone-400">
            <span className="text-xs font-medium">No image provided</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={typeMeta.variant} className="shadow-xs backdrop-blur-xs">
            {listing.listing_type === "Exchange" && (
              <Repeat className="h-3 w-3" />
            )}
            {typeMeta.label}
          </Badge>
          {listing.is_sample && (
            <Badge
              variant="outline"
              className="bg-[#FAF8F5]/95 text-[11px] text-stone-700 shadow-xs"
            >
              <Sparkles className="h-3 w-3 text-[#C84B31]" />
              Sample
            </Badge>
          )}
        </div>

        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton
            listingId={listing.id}
            initialFavorited={listing.is_favorited}
          />
        </div>

        <div className="absolute bottom-2.5 left-3">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-xs",
              statusMeta.className
            )}
          >
            {statusMeta.label}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.04em] text-stone-500">
            <span className="font-semibold text-[#C84B31]">
              {listing.category}
            </span>
            <span>{listing.condition}</span>
          </div>

          <Link href={`/marketplace/${listing.id}`} className="mt-1.5 block">
            <h3 className="line-clamp-1 text-base font-semibold tracking-[-0.01em] text-stone-900 transition-colors group-hover:text-[#C84B31]">
              {listing.title}
            </h3>
          </Link>

          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            {listing.listing_type === "Free" ? (
              <span className="text-lg font-bold text-green-700">FREE</span>
            ) : listing.listing_type === "Exchange" &&
              Number(listing.price) <= 0 ? (
              <span className="text-sm font-semibold text-amber-800">
                Open to Exchange
              </span>
            ) : (
              <span className="text-lg font-bold text-stone-900">
                {formatINR(listing.price)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#F0ECE4] pt-3 text-xs text-stone-500">
          <Link
            href={`/seller/${listing.user_id}`}
            className="flex min-w-0 items-center gap-2 hover:text-[#C84B31]"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDF1ED] text-[10px] font-semibold text-[#9F351F]">
              {getInitials(sellerName)}
            </span>
            <span className="truncate font-medium">{sellerName}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            {listing.location && (
              <span className="hidden items-center gap-0.5 sm:inline-flex">
                <MapPin className="h-3 w-3 text-stone-400" />
                <span className="max-w-[85px] truncate">{listing.location}</span>
              </span>
            )}
            <span>{formatRelativeDate(listing.created_at)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
