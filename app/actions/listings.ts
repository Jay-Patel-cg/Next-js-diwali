"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { LISTING_STATUSES } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { listingSchema, type ListingFormValues } from "@/lib/validations";
import type { ListingStatus } from "@/types/database";

const imageUrlsSchema = z
  .array(z.string().url("Invalid image URL"))
  .max(5, "Maximum 5 images allowed");

export async function createListingAction(
  values: ListingFormValues,
  imageUrls: string[]
): Promise<{ id?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const parsed = listingSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid listing data" };
  }

  const parsedImages = imageUrlsSchema.safeParse(imageUrls);
  if (!parsedImages.success) {
    return { error: parsedImages.error.issues[0]?.message ?? "Invalid images" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in to publish a listing." };
  }

  const data = parsed.data;
  const normalizedPrice = data.listing_type === "For Sale" ? data.price : 0;

  const { data: created, error } = await supabase
    .from("listings")
    .insert({
      user_id: user.id,
      title: data.title,
      description: data.description,
      price: normalizedPrice,
      category: data.category,
      condition: data.condition,
      listing_type: data.listing_type,
      exchange_description:
        data.listing_type === "Exchange"
          ? data.exchange_description || null
          : null,
      location: data.location || null,
      contact_preference: data.contact_preference,
      status: "Available",
      is_sample: false,
    })
    .select("id")
    .single();

  if (error || !created) {
    return { error: error?.message ?? "Failed to create listing." };
  }

  if (parsedImages.data.length > 0) {
    const { error: imgError } = await supabase.from("listing_images").insert(
      parsedImages.data.map((url, index) => ({
        listing_id: created.id,
        image_url: url,
        sort_order: index,
      }))
    );
    if (imgError) {
      return { error: "Listing created, but images failed to save." };
    }
  }

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/listings");

  return { id: created.id };
}

export async function updateListingAction(
  listingId: string,
  values: ListingFormValues,
  imageUrls: string[]
): Promise<{ id?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const parsed = listingSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid listing data" };
  }

  const parsedImages = imageUrlsSchema.safeParse(imageUrls);
  if (!parsedImages.success) {
    return { error: parsedImages.error.issues[0]?.message ?? "Invalid images" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Authentication required." };
  }

  const data = parsed.data;
  const normalizedPrice = data.listing_type === "For Sale" ? data.price : 0;

  const { data: updated, error } = await supabase
    .from("listings")
    .update({
      title: data.title,
      description: data.description,
      price: normalizedPrice,
      category: data.category,
      condition: data.condition,
      listing_type: data.listing_type,
      exchange_description:
        data.listing_type === "Exchange"
          ? data.exchange_description || null
          : null,
      location: data.location || null,
      contact_preference: data.contact_preference,
      status: (data.status as ListingStatus) ?? "Available",
    })
    .eq("id", listingId)
    .eq("user_id", user.id)
    .select("id")
    .single();

  if (error || !updated) {
    return { error: error?.message ?? "Could not update listing." };
  }

  await supabase.from("listing_images").delete().eq("listing_id", listingId);

  if (parsedImages.data.length > 0) {
    await supabase.from("listing_images").insert(
      parsedImages.data.map((url, index) => ({
        listing_id: listingId,
        image_url: url,
        sort_order: index,
      }))
    );
  }

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath(`/marketplace/${listingId}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/listings");

  return { id: listingId };
}

export async function updateListingStatusAction(
  listingId: string,
  status: ListingStatus
): Promise<{ success?: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }
  if (!LISTING_STATUSES.includes(status)) {
    return { error: "Invalid listing status." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Authentication required." };

  const { error } = await supabase
    .from("listings")
    .update({ status })
    .eq("id", listingId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath(`/marketplace/${listingId}`);
  revalidatePath("/saved");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/listings");

  return { success: true };
}

export async function deleteListingAction(
  listingId: string
): Promise<{ success?: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Authentication required." };

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath("/saved");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/listings");

  return { success: true };
}
