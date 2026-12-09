"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { createListingAction, updateListingAction } from "@/app/actions/listings";
import { ImageUpload } from "@/components/listing/image-upload";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  CONDITIONS,
  CONTACT_PREFERENCES,
  LISTING_STATUSES,
  LISTING_TYPES,
} from "@/lib/constants";
import { listingSchema, type ListingFormValues } from "@/lib/validations";
import type {
  ContactPreference,
  ListingCategory,
  ListingCondition,
  ListingStatus,
  ListingType,
  ListingWithDetails,
} from "@/types/database";

interface ListingFormProps {
  userId: string;
  initialListing?: ListingWithDetails;
  defaultContactPreference?: ContactPreference;
}

export function ListingForm({
  userId,
  initialListing,
  defaultContactPreference = "in_app",
}: ListingFormProps) {
  const isEditing = Boolean(initialListing);
  const router = useRouter();

  const [images, setImages] = useState<string[]>(
    initialListing?.listing_images.map((img) => img.image_url) ?? []
  );
  const [aiDetails, setAiDetails] = useState("");
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [suggestingCat, setSuggestingCat] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: initialListing?.title ?? "",
      description: initialListing?.description ?? "",
      price: initialListing ? Number(initialListing.price) : 0,
      category: initialListing?.category ?? "Books",
      condition: initialListing?.condition ?? "Good",
      listing_type: initialListing?.listing_type ?? "For Sale",
      exchange_description: initialListing?.exchange_description ?? "",
      location: initialListing?.location ?? "",
      contact_preference:
        initialListing?.contact_preference ?? defaultContactPreference,
      status: initialListing?.status ?? "Available",
    },
  });

  const title = useWatch({ control, name: "title" });
  const description = useWatch({ control, name: "description" });
  const category = useWatch({ control, name: "category" });
  const condition = useWatch({ control, name: "condition" });
  const listingType = useWatch({ control, name: "listing_type" });
  const contactPreference = useWatch({ control, name: "contact_preference" });
  const status = useWatch({ control, name: "status" });

  const handleSuggestCategory = async () => {
    if (!title || title.trim().length < 2) {
      toast.info("Enter an item name first to suggest a category.");
      return;
    }

    setSuggestingCat(true);
    try {
      const res = await fetch("/api/ai/suggest-category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not suggest category");
        return;
      }
      setValue("category", data.category as ListingCategory, {
        shouldValidate: true,
      });
      toast.success(`Suggested category: ${data.category}`);
    } finally {
      setSuggestingCat(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!title || title.trim().length < 2) {
      toast.info("Enter an item name first.");
      return;
    }

    setGeneratingDesc(true);
    try {
      const res = await fetch("/api/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          condition,
          category,
          details: aiDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not generate description");
        return;
      }
      setValue("description", data.description, { shouldValidate: true });
      toast.success(
        "Description drafted from your notes! Feel free to edit it."
      );
    } finally {
      setGeneratingDesc(false);
    }
  };

  const onSubmit = async (values: ListingFormValues) => {
    setSubmitting(true);
    try {
      const result = isEditing
        ? await updateListingAction(initialListing!.id, values, images)
        : await createListingAction(values, images);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(
        isEditing
          ? "Listing updated successfully!"
          : "Listing published on CampusSwap!"
      );
      router.push(`/marketplace/${result.id}`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          {isEditing ? "Edit Listing" : "Sell, Exchange, or Give Away"}
        </CardTitle>
        <CardDescription>
          Share honest details and photos so fellow students know what to expect.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label>Product Photos</Label>
            <ImageUpload userId={userId} images={images} onChange={setImages} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="title">Item name</Label>
              <Input
                id="title"
                placeholder="e.g. Casio fx-991EX Scientific Calculator"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-rose-600">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label>Category</Label>
                <button
                  type="button"
                  onClick={handleSuggestCategory}
                  disabled={suggestingCat}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#C84B31] hover:text-[#9F351F] cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  {suggestingCat ? "Suggesting..." : "Suggest Category"}
                </button>
              </div>
              <Select
                value={category}
                onValueChange={(val) =>
                  setValue("category", val as ListingCategory, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-rose-600">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Condition</Label>
              <Select
                value={condition}
                onValueChange={(val) =>
                  setValue("condition", val as ListingCondition, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((cond) => (
                    <SelectItem key={cond} value={cond}>
                      {cond}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.condition && (
                <p className="text-xs text-rose-600">
                  {errors.condition.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Listing type</Label>
              <Select
                value={listingType}
                onValueChange={(val) => {
                  const next = val as ListingType;
                  setValue("listing_type", next, { shouldValidate: true });
                  if (next === "Free") {
                    setValue("price", 0, { shouldValidate: true });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LISTING_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {listingType === "For Sale" ? (
              <div className="space-y-1.5">
                <Label htmlFor="price">Price (₹)</Label>
                <Input
                  id="price"
                  type="number"
                  min={1}
                  placeholder="e.g. 850"
                  {...register("price")}
                />
                {errors.price && (
                  <p className="text-xs text-rose-600">
                    {errors.price.message}
                  </p>
                )}
              </div>
            ) : listingType === "Free" ? (
              <div className="flex items-end pb-2">
                <div className="w-full rounded-xl border border-green-200 bg-green-50 px-3.5 py-2 text-sm font-medium text-green-800">
                  Listed as FREE for fellow students
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="price">Estimated value (₹, optional)</Label>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  placeholder="0 if exchange only"
                  {...register("price")}
                />
              </div>
            )}
          </div>

          {listingType === "Exchange" && (
            <div className="space-y-1.5">
              <Label htmlFor="exchange_description">
                What would you like in exchange?
              </Label>
              <Input
                id="exchange_description"
                placeholder="e.g. Looking for a 10,000mAh power bank or 4th sem textbooks"
                {...register("exchange_description")}
              />
              {errors.exchange_description && (
                <p className="text-xs text-rose-600">
                  {errors.exchange_description.message}
                </p>
              )}
            </div>
          )}

          <div className="space-y-3 rounded-2xl border border-[#F2D5CD] bg-[#FDF1ED]/70 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="h-4 w-4 text-[#C84B31]" />
                <span className="text-sm font-semibold text-stone-900">
                  AI Description Assistant
                </span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleGenerateDescription}
                disabled={generatingDesc}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generatingDesc ? "Drafting..." : "Generate Description"}
              </Button>
            </div>
            <Input
              value={aiDetails}
              onChange={(e) => setAiDetails(e.target.value)}
              placeholder="Important details to include (e.g. bought 6 months ago, charger included, no scratches)"
              className="bg-white"
            />
            <p className="text-[11px] text-stone-500">
              Uses only the details you provide without inventing specs. You can
              edit the generated text below.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={5}
              placeholder="Describe the condition, how long you used it, and what is included..."
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-rose-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="location">Campus / Meetup spot (optional)</Label>
              <Input
                id="location"
                placeholder="e.g. Central Library, Hostel 3 Gate"
                {...register("location")}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Contact preference</Label>
              <Select
                value={contactPreference}
                onValueChange={(val) =>
                  setValue("contact_preference", val as ContactPreference, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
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

            {isEditing && (
              <div className="space-y-1.5">
                <Label>Availability status</Label>
                <Select
                  value={status}
                  onValueChange={(val) =>
                    setValue("status", val as ListingStatus, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LISTING_STATUSES.map((st) => (
                      <SelectItem key={st} value={st}>
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? isEditing
                  ? "Saving changes..."
                  : "Publishing..."
                : isEditing
                ? "Save Changes"
                : "Publish Listing"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
