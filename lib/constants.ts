import type {
  ContactPreference,
  EnquiryStatus,
  ListingCategory,
  ListingCondition,
  ListingStatus,
  ListingType,
} from "@/types/database";

export const CATEGORIES: readonly ListingCategory[] = [
  "Books",
  "Electronics",
  "Furniture",
  "Stationery",
  "Clothing",
  "Sports",
  "Accessories",
  "Other",
] as const;

export const CONDITIONS: readonly ListingCondition[] = [
  "Brand New",
  "Like New",
  "Good",
  "Fair",
] as const;

export const LISTING_TYPES: readonly ListingType[] = [
  "For Sale",
  "Free",
  "Exchange",
] as const;

export const LISTING_STATUSES: readonly ListingStatus[] = [
  "Available",
  "Reserved",
  "Sold",
  "Inactive",
] as const;

export const ENQUIRY_STATUSES: readonly EnquiryStatus[] = [
  "Pending",
  "Accepted",
  "Rejected",
  "Completed",
  "Cancelled",
] as const;

export const CONTACT_PREFERENCES: readonly {
  value: ContactPreference;
  label: string;
  description: string;
}[] = [
  {
    value: "in_app",
    label: "In-app Enquiries",
    description: "Receive structured messages & offers on CampusSwap",
  },
  {
    value: "email",
    label: "Campus Email",
    description: "Prefer follow-up via university email after enquiry",
  },
  {
    value: "phone",
    label: "Phone Call",
    description: "Prefer direct call after accepting an enquiry",
  },
  {
    value: "whatsapp",
    label: "WhatsApp",
    description: "Prefer WhatsApp coordination for campus meetup",
  },
] as const;

export const CATEGORY_META: Record<
  ListingCategory,
  { slug: string; description: string; accentClass: string }
> = {
  Books: {
    slug: "books",
    description: "Textbooks, GATE/GRE prep guides, novels & course notes",
    accentClass: "bg-[#FDF1ED] text-[#B8432A] border-[#F5CFC6]",
  },
  Electronics: {
    slug: "electronics",
    description: "Laptops, calculators, headphones, monitors & chargers",
    accentClass: "bg-stone-900 text-stone-50 border-stone-800",
  },
  Furniture: {
    slug: "furniture",
    description: "Study desks, hostel chairs, lamps, shelves & mattresses",
    accentClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  Stationery: {
    slug: "stationery",
    description: "Drafting tools, lab coats, notebooks & art supplies",
    accentClass: "bg-green-50 text-green-800 border-green-200",
  },
  Clothing: {
    slug: "clothing",
    description: "Hoodies, formal interview wear, lab gear & ethnic wear",
    accentClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  Sports: {
    slug: "sports",
    description: "Bicycles, badminton rackets, yoga mats & gym gear",
    accentClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
  Accessories: {
    slug: "accessories",
    description: "Backpacks, watches, laptop sleeves & dorm organizers",
    accentClass: "bg-[#F4EFE8] text-stone-800 border-[#E2D9CC]",
  },
  Other: {
    slug: "other",
    description: "Musical instruments, kitchen essentials & campus extras",
    accentClass: "bg-stone-100 text-stone-700 border-stone-200",
  },
};

export function categoryFromSlug(slug: string): ListingCategory | null {
  const normalized = slug.trim().toLowerCase();
  const match = CATEGORIES.find((c) => c.toLowerCase() === normalized);
  return match ?? null;
}

export const MAX_LISTING_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const PAGE_SIZE = 12;
