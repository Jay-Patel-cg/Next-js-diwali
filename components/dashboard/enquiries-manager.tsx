"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCheck,
  MessageSquare,
  Search,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { respondToEnquiryAction } from "@/app/actions/enquiries";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatINR, formatRelativeDate } from "@/lib/utils";
import type { EnquiryStatus, EnquiryWithDetails } from "@/types/database";

const ENQUIRY_BADGE: Record<
  EnquiryStatus,
  "warning" | "success" | "destructive" | "secondary" | "muted"
> = {
  Pending: "warning",
  Accepted: "success",
  Rejected: "destructive",
  Completed: "secondary",
  Cancelled: "muted",
};

export function EnquiriesManager({
  initialReceived,
  initialSent,
}: {
  initialReceived: EnquiryWithDetails[];
  initialSent: EnquiryWithDetails[];
}) {
  const [received, setReceived] = useState(initialReceived);
  const [sent, setSent] = useState(initialSent);
  const [tab, setTab] = useState<string>("Received");
  const [search, setSearch] = useState("");
  const [replyNotes, setReplyNotes] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const combined = [
    ...received.map((e) => ({ ...e, direction: "received" as const })),
    ...sent.map((e) => ({ ...e, direction: "sent" as const })),
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const items = combined.filter((item) => {
    const matchesTab =
      tab === "Received"
        ? item.direction === "received"
        : tab === "Sent"
        ? item.direction === "sent"
        : item.status === tab;

    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      item.listings?.title?.toLowerCase().includes(term) ||
      item.message.toLowerCase().includes(term) ||
      item.buyer?.full_name?.toLowerCase().includes(term) ||
      item.seller?.full_name?.toLowerCase().includes(term);

    return matchesTab && matchesSearch;
  });

  const handleAction = (
    enquiryId: string,
    direction: "received" | "sent",
    nextStatus: "Accepted" | "Rejected" | "Completed" | "Cancelled"
  ) => {
    const note = replyNotes[enquiryId]?.trim();
    startTransition(async () => {
      const res = await respondToEnquiryAction(enquiryId, nextStatus, note);
      if (res.error) {
        toast.error(res.error);
        return;
      }

      const updater = (list: EnquiryWithDetails[]) =>
        list.map((e) =>
          e.id === enquiryId
            ? {
                ...e,
                status: nextStatus,
                seller_response: note ?? e.seller_response,
              }
            : e
        );

      if (direction === "received") setReceived(updater);
      else setSent(updater);

      toast.success(`Enquiry marked as ${nextStatus}`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="Received">
              Received ({received.length})
            </TabsTrigger>
            <TabsTrigger value="Sent">Sent ({sent.length})</TabsTrigger>
            <TabsTrigger value="Pending">Pending</TabsTrigger>
            <TabsTrigger value="Accepted">Accepted</TabsTrigger>
            <TabsTrigger value="Rejected">Rejected</TabsTrigger>
            <TabsTrigger value="Completed">Completed</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search enquiries..."
            className="pl-9"
          />
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No enquiries found"
          description="When students enquire about your listings or you send offers to sellers, they will appear here."
          actionLabel="Browse Marketplace"
          actionHref="/marketplace"
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const counterpart =
              item.direction === "received" ? item.buyer : item.seller;

            return (
              <div
                key={`${item.direction}-${item.id}`}
                className="space-y-3 rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.03)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={ENQUIRY_BADGE[item.status]}>
                        {item.status}
                      </Badge>
                      <Badge variant="outline">
                        {item.direction === "received" ? "Incoming" : "Sent"}
                      </Badge>
                      {item.offer_price !== null && (
                        <Badge variant="secondary" className="tabular-nums">
                          Offer: {formatINR(item.offer_price)}
                        </Badge>
                      )}
                      <span className="text-xs text-stone-400">
                        {formatRelativeDate(item.created_at)}
                      </span>
                    </div>

                    <Link
                      href={`/marketplace/${item.listing_id}`}
                      className="block text-base font-semibold text-stone-900 hover:text-[#C84B31]"
                    >
                      {item.listings?.title ?? "Listing"}
                    </Link>

                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <User className="h-3.5 w-3.5" />
                      <span>
                        {item.direction === "received" ? "Buyer: " : "Seller: "}
                      </span>
                      {counterpart ? (
                        <Link
                          href={`/seller/${counterpart.id}`}
                          className="font-medium text-stone-700 hover:text-[#C84B31]"
                        >
                          {counterpart.full_name || "Campus Student"}
                        </Link>
                      ) : (
                        <span>Campus Student</span>
                      )}
                      {counterpart?.college_name && (
                        <span>· {counterpart.college_name}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FAF8F5] p-3.5 text-sm text-stone-700">
                  {item.message}
                </div>

                {item.seller_response && (
                  <div className="rounded-xl border border-[#F2D5CD] bg-[#FDF1ED] p-3 text-xs text-[#9F351F]">
                    <span className="font-semibold">Seller note: </span>
                    {item.seller_response}
                  </div>
                )}

                {item.direction === "received" &&
                  (item.status === "Pending" || item.status === "Accepted") && (
                    <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
                      {item.status === "Pending" && (
                        <Input
                          value={replyNotes[item.id] ?? ""}
                          onChange={(e) =>
                            setReplyNotes((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional meetup note or response for buyer..."
                          className="flex-1"
                        />
                      )}

                      <div className="flex flex-wrap gap-2">
                        {item.status === "Pending" && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              disabled={isPending}
                              onClick={() =>
                                handleAction(item.id, "received", "Accepted")
                              }
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept Offer
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isPending}
                              onClick={() =>
                                handleAction(item.id, "received", "Rejected")
                              }
                              className="text-rose-700 hover:bg-rose-50"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </>
                        )}

                        {item.status === "Accepted" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={isPending}
                            onClick={() =>
                              handleAction(item.id, "received", "Completed")
                            }
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            Mark Completed
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                {item.direction === "sent" && item.status === "Pending" && (
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() =>
                        handleAction(item.id, "sent", "Cancelled")
                      }
                    >
                      Cancel Enquiry
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
