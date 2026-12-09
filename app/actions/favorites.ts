"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export async function toggleFavoriteAction(
  listingId: string
): Promise<{ favorited?: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sign in to save listings to your favorites." };
  }

  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", user.id)
    .eq("listing_id", listingId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("id", existing.id)
      .eq("user_id", user.id);

    if (error) return { error: error.message };
    revalidatePath("/");
    revalidatePath("/marketplace");
    revalidatePath(`/marketplace/${listingId}`);
    revalidatePath("/saved");
    revalidatePath("/dashboard");
    return { favorited: false };
  }

  const { error } = await supabase.from("favorites").insert({
    user_id: user.id,
    listing_id: listingId,
  });

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/marketplace");
  revalidatePath(`/marketplace/${listingId}`);
  revalidatePath("/saved");
  revalidatePath("/dashboard");
  return { favorited: true };
}
