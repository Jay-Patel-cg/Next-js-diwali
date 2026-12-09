"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  enquiryResponseSchema,
  enquirySchema,
  type EnquiryFormValues,
} from "@/lib/validations";
import type { EnquiryStatus } from "@/types/database";

export async function createEnquiryAction(
  values: EnquiryFormValues
): Promise<{ id?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const parsed = enquirySchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid enquiry" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to contact the seller." };
  }

  const { data: listing, error: listingErr } = await supabase
    .from("listings")
    .select("id, user_id, status")
    .eq("id", parsed.data.listing_id)
    .single();

  if (listingErr || !listing) {
    return { error: "Listing could not be found." };
  }

  if (listing.user_id === user.id) {
    return { error: "You cannot submit an enquiry on your own listing." };
  }

  if (listing.status === "Sold" || listing.status === "Inactive") {
    return { error: "This listing is no longer accepting enquiries." };
  }

  const { data: created, error } = await supabase
    .from("enquiries")
    .insert({
      listing_id: listing.id,
      seller_id: listing.user_id,
      buyer_id: user.id,
      message: parsed.data.message,
      offer_price: parsed.data.offer_price,
      status: "Pending",
    })
    .select("id")
    .single();

  if (error || !created) {
    return { error: error?.message ?? "Failed to send enquiry." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/enquiries");
  revalidatePath("/dashboard/notifications");

  return { id: created.id };
}

export async function respondToEnquiryAction(
  enquiryId: string,
  status: Extract<EnquiryStatus, "Accepted" | "Rejected" | "Completed" | "Cancelled">,
  sellerResponse?: string
): Promise<{ success?: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const parsed = enquiryResponseSchema.safeParse({
    status,
    seller_response: sellerResponse,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid action" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Authentication required." };

  const { data: enquiry } = await supabase
    .from("enquiries")
    .select("id, buyer_id, seller_id, status")
    .eq("id", enquiryId)
    .single();

  if (!enquiry) return { error: "Enquiry not found." };

  const isBuyer = enquiry.buyer_id === user.id;
  const isSeller = enquiry.seller_id === user.id;

  if (!isBuyer && !isSeller) {
    return { error: "Unauthorized." };
  }

  if (isBuyer && status !== "Cancelled") {
    return { error: "Buyers can only cancel pending enquiries." };
  }

  if (isBuyer && enquiry.status !== "Pending") {
    return { error: "Only pending enquiries can be cancelled." };
  }

  const updatePayload: { status: string; seller_response?: string } = {
    status: parsed.data.status,
  };
  if (isSeller && parsed.data.seller_response !== undefined) {
    updatePayload.seller_response = parsed.data.seller_response;
  }

  const { error } = await supabase
    .from("enquiries")
    .update(updatePayload)
    .eq("id", enquiryId);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/enquiries");
  revalidatePath("/dashboard/notifications");

  return { success: true };
}
