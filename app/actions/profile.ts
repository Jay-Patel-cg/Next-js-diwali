"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { profileSchema, type ProfileFormValues } from "@/lib/validations";

export async function updateProfileAction(
  values: ProfileFormValues,
  avatarUrl?: string | null
): Promise<{ success?: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured yet." };
  }

  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid profile data" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Authentication required." };

  const payload: Record<string, unknown> = {
    id: user.id,
    full_name: parsed.data.full_name,
    college_name: parsed.data.college_name || null,
    campus: parsed.data.campus || null,
    phone: parsed.data.phone || null,
    contact_preference: parsed.data.contact_preference,
  };

  if (avatarUrl !== undefined) {
    payload.avatar_url = avatarUrl;
  }

  const { error } = await supabase.from("profiles").upsert(payload);
  if (error) return { error: error.message };

  revalidatePath("/profile");
  revalidatePath(`/seller/${user.id}`);
  revalidatePath("/", "layout");

  return { success: true };
}
