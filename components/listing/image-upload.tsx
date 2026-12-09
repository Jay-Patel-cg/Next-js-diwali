"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_LISTING_IMAGES,
} from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface ImageUploadProps {
  userId: string;
  images: string[];
  onChange: (urls: string[]) => void;
}

export function ImageUpload({ userId, images, onChange }: ImageUploadProps) {
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    if (images.length + files.length > MAX_LISTING_IMAGES) {
      toast.error(`You can upload at most ${MAX_LISTING_IMAGES} images.`);
      e.target.value = "";
      return;
    }

    if (!isSupabaseConfigured()) {
      toast.error("Supabase Storage is not configured yet.");
      e.target.value = "";
      return;
    }

    const validFiles: File[] = [];
    for (const file of files) {
      if (
        !ALLOWED_IMAGE_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
        )
      ) {
        toast.error(
          `${file.name}: Only JPG, PNG, WebP, or GIF images are allowed.`
        );
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast.error(`${file.name}: Image must be smaller than 5MB.`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      e.target.value = "";
      return;
    }

    setUploadingCount(validFiles.length);
    const supabase = createClient();
    const uploadedUrls: string[] = [];

    try {
      for (const file of validFiles) {
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `${userId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error } = await supabase.storage
          .from("listing-images")
          .upload(filePath, file);

        if (error) {
          toast.error(`Failed to upload ${file.name}: ${error.message}`);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("listing-images").getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls]);
        toast.success(
          `Uploaded ${uploadedUrls.length} ${
            uploadedUrls.length === 1 ? "image" : "images"
          }`
        );
      }
    } finally {
      setUploadingCount(0);
      e.target.value = "";
    }
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-[#E7E1D8] bg-[#F5F1EB]"
          >
            <Image
              src={url}
              alt={`Listing photo ${idx + 1}`}
              fill
              sizes="180px"
              className="object-cover"
            />
            {idx === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-stone-900/80 px-2 py-0.5 text-[10px] font-medium text-white">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              aria-label={`Remove photo ${idx + 1}`}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-rose-700 shadow-xs transition-opacity hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {images.length < MAX_LISTING_IMAGES && (
          <label
            htmlFor="listing-image-input"
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#DFD8CE] bg-[#FAF8F5] p-3 text-center text-stone-500 transition-colors hover:border-[#C84B31] hover:bg-[#FDF1ED] hover:text-[#9F351F]"
          >
            {uploadingCount > 0 ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-[#C84B31]" />
                <span className="text-xs font-medium">
                  Uploading ({uploadingCount})...
                </span>
              </>
            ) : (
              <>
                <ImagePlus className="h-6 w-6" />
                <span className="text-xs font-medium">Add Photos</span>
                <span className="text-[10px] text-stone-400">
                  Max {MAX_LISTING_IMAGES} · 5MB
                </span>
              </>
            )}
            <input
              id="listing-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              disabled={uploadingCount > 0}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        )}
      </div>
      <p className="text-xs text-stone-500">
        Upload clear photos of your item. The first photo appears as the cover
        image.
      </p>
    </div>
  );
}
