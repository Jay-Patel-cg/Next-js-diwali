"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IndianRupee, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { createEnquiryAction } from "@/app/actions/enquiries";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatINR } from "@/lib/utils";
import { enquirySchema, type EnquiryFormValues } from "@/lib/validations";
import type { ListingStatus, ListingType } from "@/types/database";

interface EnquiryFormDialogProps {
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingType: ListingType;
  listingStatus: ListingStatus;
  isOwner: boolean;
  isAuthenticated: boolean;
  mode: "enquiry" | "offer";
}

export function EnquiryFormDialog({
  listingId,
  listingTitle,
  listingPrice,
  listingType,
  listingStatus,
  isOwner,
  isAuthenticated,
  mode,
}: EnquiryFormDialogProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const isDisabled =
    isOwner || listingStatus === "Sold" || listingStatus === "Inactive";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      listing_id: listingId,
      message:
        mode === "offer"
          ? `Hi! I would like to make an offer on "${listingTitle}".`
          : `Hi! Is "${listingTitle}" still available for pickup on campus?`,
      offer_price:
        mode === "offer" && listingType === "For Sale" && listingPrice > 0
          ? listingPrice
          : null,
    },
  });

  const handleOpenClick = () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to contact the seller");
      router.push(`/login?next=/marketplace/${listingId}`);
      return;
    }
    setOpen(true);
  };

  const onSubmit = async (values: EnquiryFormValues) => {
    setSubmitting(true);
    try {
      const res = await createEnquiryAction(values);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(
        mode === "offer"
          ? "Offer sent! Track seller response in your dashboard."
          : "Enquiry sent to seller!"
      );
      reset();
      setOpen(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  if (isOwner) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={mode === "enquiry" ? "default" : "dark"}
          size="lg"
          disabled={isDisabled}
          onClick={(e) => {
            if (!isAuthenticated) {
              e.preventDefault();
              handleOpenClick();
            }
          }}
          className="flex-1"
        >
          {mode === "enquiry" ? (
            <>
              <MessageSquare className="h-4 w-4" />
              Contact Seller
            </>
          ) : (
            <>
              <IndianRupee className="h-4 w-4" />
              Make an Offer
            </>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "offer" ? "Make an Offer" : "Contact Seller"}
          </DialogTitle>
          <DialogDescription>
            Sending enquiry for{" "}
            <span className="font-medium text-stone-900">{listingTitle}</span>
            {listingType === "For Sale" &&
              listingPrice > 0 &&
              ` (Listed at ${formatINR(listingPrice)})`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input type="hidden" {...register("listing_id")} />

          {listingType === "For Sale" && (
            <div className="space-y-1.5">
              <Label htmlFor={`offer-${mode}`}>
                Offer price (₹){mode === "enquiry" ? " (optional)" : ""}
              </Label>
              <Input
                id={`offer-${mode}`}
                type="number"
                min={0}
                placeholder="Enter your offer in ₹"
                {...register("offer_price")}
              />
              {errors.offer_price && (
                <p className="text-xs text-rose-600">
                  {errors.offer_price.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor={`message-${mode}`}>Message to seller</Label>
            <Textarea
              id={`message-${mode}`}
              rows={4}
              placeholder="Ask about item condition, meetup spot, or exchange details..."
              {...register("message")}
            />
            {errors.message && (
              <p className="text-xs text-rose-600">{errors.message.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send Enquiry"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
