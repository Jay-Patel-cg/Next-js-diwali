export type ListingCategory =
  | "Books"
  | "Electronics"
  | "Furniture"
  | "Stationery"
  | "Clothing"
  | "Sports"
  | "Accessories"
  | "Other";

export type ListingCondition = "Brand New" | "Like New" | "Good" | "Fair";

export type ListingType = "For Sale" | "Free" | "Exchange";

export type ListingStatus = "Available" | "Reserved" | "Sold" | "Inactive";

export type ContactPreference = "in_app" | "email" | "phone" | "whatsapp";

export type EnquiryStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Completed"
  | "Cancelled";

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  college_name: string | null;
  campus: string | null;
  phone: string | null;
  contact_preference: ContactPreference;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface PublicProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  college_name: string | null;
  campus: string | null;
  contact_preference: ContactPreference;
  is_demo: boolean;
  created_at: string;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  image_url: string;
  sort_order: number;
  created_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  category: ListingCategory;
  condition: ListingCondition;
  listing_type: ListingType;
  exchange_description: string | null;
  location: string | null;
  contact_preference: ContactPreference;
  status: ListingStatus;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListingWithDetails extends Listing {
  profiles: PublicProfile | null;
  listing_images: ListingImage[];
  is_favorited?: boolean;
}

export interface FavoriteWithListing {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
  listings: ListingWithDetails | null;
}

export interface Enquiry {
  id: string;
  listing_id: string;
  seller_id: string;
  buyer_id: string;
  message: string;
  offer_price: number | null;
  seller_response: string | null;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
}

export interface EnquiryWithDetails extends Enquiry {
  listings: {
    id: string;
    title: string;
    price: number;
    listing_type: ListingType;
    status: ListingStatus;
    listing_images: ListingImage[];
  } | null;
  buyer: PublicProfile | null;
  seller: PublicProfile | null;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  related_listing_id: string | null;
  related_enquiry_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface DashboardStats {
  activeListings: number;
  soldItems: number;
  reservedItems: number;
  totalEnquiriesReceived: number;
  pendingOffers: number;
  savedListings: number;
}
