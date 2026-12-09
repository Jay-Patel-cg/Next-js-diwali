"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  EyeOff,
  Package,
  PauseCircle,
  PlayCircle,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteListingAction,
  updateListingStatusAction,
} from "@/app/actions/listings";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatINR, formatRelativeDate } from "@/lib/utils";
import type { ListingStatus, ListingWithDetails } from "@/types/database";

const STATUS_BADGE: Record<
  ListingStatus,
  "success" | "warning" | "destructive" | "muted"
> = {
  Available: "success",
  Reserved: "warning",
  Sold: "destructive",
  Inactive: "muted",
};

export function MyListingsManager({
  initialListings,
}: {
  initialListings: ListingWithDetails[];
}) {
  const [listings, setListings] = useState(initialListings);
  const [tab, setTab] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const filtered = listings.filter((item) => {
    const matchesTab =
      tab === "All"
        ? true
        : tab === "Active"
        ? item.status === "Available"
        : item.status === tab;

    const matchesSearch =
      !search.trim() ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const handleStatusChange = (id: string, nextStatus: ListingStatus) => {
    startTransition(async () => {
      const res = await updateListingStatusAction(id, nextStatus);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l))
      );
      toast.success(`Listing marked as ${nextStatus}`);
      router.refresh();
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteId) return;
    const idToDelete = deleteId;
    startTransition(async () => {
      const res = await deleteListingAction(idToDelete);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      setListings((prev) => prev.filter((l) => l.id !== idToDelete));
      setDeleteId(null);
      toast.success("Listing deleted");
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="All">All ({listings.length})</TabsTrigger>
            <TabsTrigger value="Active">
              Active (
              {listings.filter((l) => l.status === "Available").length})
            </TabsTrigger>
            <TabsTrigger value="Reserved">
              Reserved (
              {listings.filter((l) => l.status === "Reserved").length})
            </TabsTrigger>
            <TabsTrigger value="Sold">
              Sold ({listings.filter((l) => l.status === "Sold").length})
            </TabsTrigger>
            <TabsTrigger value="Inactive">
              Inactive (
              {listings.filter((l) => l.status === "Inactive").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter your listings..."
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No listings in this view"
          description={
            listings.length === 0
              ? "You haven't posted any items yet. List textbooks, electronics, or dorm items in seconds."
              : "No listings match the selected status tab or search term."
          }
          actionLabel={listings.length === 0 ? "Sell an Item" : undefined}
          actionHref={listings.length === 0 ? "/sell" : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const thumb = item.listing_images?.[0]?.image_url;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#E7E1D8] bg-white p-4 shadow-[0_1px_2px_rgba(28,25,23,0.03)] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <Link
                    href={`/marketplace/${item.id}`}
                    className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F5F1EB]"
                  >
                    {thumb ? (
                      <Image
                        src={thumb}
                        alt={item.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-stone-400">
                        No photo
                      </div>
                    )}
                  </Link>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={STATUS_BADGE[item.status]}>
                        {item.status}
                      </Badge>
                      <Badge variant="outline">{item.listing_type}</Badge>
                      <span className="text-xs text-stone-400">
                        {formatRelativeDate(item.created_at)}
                      </span>
                    </div>

                    <Link
                      href={`/marketplace/${item.id}`}
                      className="block text-base font-semibold text-stone-900 hover:text-[#C84B31]"
                    >
                      {item.title}
                    </Link>

                    <p className="text-sm font-semibold tabular-nums text-stone-700">
                      {item.listing_type === "Free"
                        ? "FREE"
                        : item.listing_type === "Exchange" &&
                          Number(item.price) <= 0
                        ? "Exchange"
                        : formatINR(item.price)}
                      <span className="ml-2 font-normal text-stone-400">
                        · {item.category} · {item.condition}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/edit-listing/${item.id}`}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                  </Button>

                  {item.status !== "Reserved" && item.status !== "Sold" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleStatusChange(item.id, "Reserved")}
                    >
                      <PauseCircle className="h-3.5 w-3.5 text-amber-700" />
                      Reserve
                    </Button>
                  )}

                  {item.status !== "Sold" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleStatusChange(item.id, "Sold")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-700" />
                      Mark Sold
                    </Button>
                  )}

                  {item.status === "Inactive" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleStatusChange(item.id, "Available")}
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Reactivate
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleStatusChange(item.id, "Inactive")}
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      Deactivate
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => setDeleteId(item.id)}
                    className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete listing?"
        description="This permanently removes the listing, its photos, and any associated enquiries. This action cannot be undone."
        confirmLabel="Delete Listing"
        loading={isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
