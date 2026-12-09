"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, ExternalLink, Save } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateProfileAction } from "@/app/actions/profile";
import {
  ALLOWED_IMAGE_TYPES,
  CONTACT_PREFERENCES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getInitials } from "@/lib/utils";
import { profileSchema, type ProfileFormValues } from "@/lib/validations";
import type { ContactPreference, Profile } from "@/types/database";

interface ProfileFormProps {
  userId: string;
  email: string;
  profile: Profile | null;
}

export function ProfileForm({ userId, email, profile }: ProfileFormProps) {
  const router = useRouter();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    profile?.avatar_url ?? null
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name || "",
      college_name: profile?.college_name || "",
      campus: profile?.campus || "",
      phone: profile?.phone || "",
      contact_preference: profile?.contact_preference || "in_app",
    },
  });

  const contactPref = useWatch({ control, name: "contact_preference" });
  const fullName = useWatch({ control, name: "full_name" });

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !ALLOWED_IMAGE_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
      )
    ) {
      toast.error("Upload a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error("Avatar image must be under 5MB.");
      return;
    }
    if (!isSupabaseConfigured()) {
      toast.error("Supabase storage is not configured.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${userId}/avatar-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from("listing-images")
        .upload(filePath, file, { upsert: true });

      if (error) {
        toast.error(error.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("listing-images").getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      toast.success("Profile photo uploaded. Save changes to persist.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    try {
      const res = await updateProfileAction(values, avatarUrl);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Profile updated!");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>
            Manage how fellow students see your public seller identity
          </CardDescription>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/seller/${userId}`}>
            View Public Profile
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-[#E7E1D8] bg-[#FAF8F5] p-4 sm:flex-row sm:items-center">
            <Avatar className="h-16 w-16">
              <AvatarImage
                src={avatarUrl ?? undefined}
                alt={fullName || "User"}
              />
              <AvatarFallback className="text-base">
                {getInitials(fullName || email)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1.5">
              <Label
                htmlFor="avatar-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2DCD2] bg-white px-3.5 py-2 text-xs font-medium text-stone-700 shadow-xs hover:bg-[#F5F1EB]"
              >
                <Camera className="h-3.5 w-3.5" />
                {uploadingAvatar ? "Uploading..." : "Change Profile Photo"}
              </Label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="sr-only"
              />
              <p className="text-xs text-stone-500">
                JPG, PNG or WebP up to 5MB.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" {...register("full_name")} />
              {errors.full_name && (
                <p className="text-xs text-rose-600">
                  {errors.full_name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Account email</Label>
              <Input id="email" value={email} disabled className="bg-stone-50" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="college_name">College / University</Label>
              <Input
                id="college_name"
                placeholder="e.g. Delhi Technological University"
                {...register("college_name")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="campus">Campus / Hostel</Label>
              <Input
                id="campus"
                placeholder="e.g. Aryabhatta Hostel"
                {...register("campus")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone number (private)</Label>
              <Input
                id="phone"
                placeholder="+91 98765 43210"
                {...register("phone")}
              />
              <p className="text-[11px] text-stone-400">
                Kept private and never exposed on public seller cards.
              </p>
              {errors.phone && (
                <p className="text-xs text-rose-600">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Preferred contact method</Label>
              <Select
                value={contactPref}
                onValueChange={(val) =>
                  setValue("contact_preference", val as ContactPreference, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose preference" />
                </SelectTrigger>
                <SelectContent>
                  {CONTACT_PREFERENCES.map((pref) => (
                    <SelectItem key={pref.value} value={pref.value}>
                      {pref.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving || uploadingAvatar}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
