import { PAGE_SIZE } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  DashboardStats,
  EnquiryWithDetails,
  FavoriteWithListing,
  ListingCategory,
  ListingCondition,
  ListingStatus,
  ListingType,
  ListingWithDetails,
  NotificationItem,
  Profile,
  PublicProfile,
} from "@/types/database";

const LISTING_SELECT = `
  id,
  user_id,
  title,
  description,
  price,
  category,
  condition,
  listing_type,
  exchange_description,
  location,
  contact_preference,
  status,
  is_sample,
  created_at,
  updated_at,
  profiles:user_id (
    id,
    full_name,
    avatar_url,
    college_name,
    campus,
    contact_preference,
    is_demo,
    created_at
  ),
  listing_images (
    id,
    listing_id,
    image_url,
    sort_order,
    created_at
  )
`;

function sortListingImages(listing: ListingWithDetails): ListingWithDetails {
  return {
    ...listing,
    listing_images: [...(listing.listing_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  };
}

export async function getCurrentUserAndProfile(): Promise<{
  user: { id: string; email?: string } | null;
  profile: Profile | null;
  unreadNotifications: number;
  configured: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return {
      user: null,
      profile: null,
      unreadNotifications: 0,
      configured: false,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      user: null,
      profile: null,
      unreadNotifications: 0,
      configured: true,
    };
  }

  const [{ data: profile }, { count }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
  ]);

  return {
    user: { id: user.id, email: user.email },
    profile: (profile as Profile | null) ?? null,
    unreadNotifications: count ?? 0,
    configured: true,
  };
}

export async function getUserFavoriteIds(userId?: string): Promise<Set<string>> {
  if (!userId || !isSupabaseConfigured()) return new Set();
  const supabase = await createClient();
  const { data } = await supabase
    .from("favorites")
    .select("listing_id")
    .eq("user_id", userId);
  return new Set((data ?? []).map((row) => row.listing_id as string));
}

export interface MarketplaceFilterParams {
  q?: string;
  category?: string;
  condition?: string;
  listingType?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function queryListings(
  params: MarketplaceFilterParams = {},
  currentUserId?: string
): Promise<{
  listings: ListingWithDetails[];
  total: number;
  configured: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { listings: [], total: 0, configured: false };
  }

  const supabase = await createClient();
  const page = Math.max(1, params.page ?? 1);
  const limit = params.limit ?? PAGE_SIZE;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("listings")
    .select(LISTING_SELECT, { count: "exact" });

  if (params.status && params.status !== "All") {
    query = query.eq("status", params.status as ListingStatus);
  } else {
    query = query.in("status", ["Available", "Reserved", "Sold"]);
  }

  if (params.category && params.category !== "All") {
    query = query.eq("category", params.category as ListingCategory);
  }
  if (params.condition && params.condition !== "All") {
    query = query.eq("condition", params.condition as ListingCondition);
  }
  if (params.listingType && params.listingType !== "All") {
    query = query.eq("listing_type", params.listingType as ListingType);
  }
  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    query = query.gte("price", params.minPrice);
  }
  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    query = query.lte("price", params.maxPrice);
  }
  if (params.location?.trim()) {
    query = query.ilike("location", `%${params.location.trim()}%`);
  }
  if (params.q?.trim()) {
    const term = params.q.trim().replace(/,/g, " ");
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`
    );
  }

  switch (params.sort) {
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    case "price_asc":
      query = query
        .order("price", { ascending: true })
        .order("created_at", { ascending: false });
      break;
    case "price_desc":
      query = query
        .order("price", { ascending: false })
        .order("created_at", { ascending: false });
      break;
    case "relevance":
      // Prioritize Available items first, then newest
      query = query
        .order("status", { ascending: true })
        .order("created_at", { ascending: false });
      break;
    case "newest":
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  query = query.range(from, to);

  const [{ data, count, error }, favIds] = await Promise.all([
    query,
    getUserFavoriteIds(currentUserId),
  ]);

  if (error || !data) {
    return { listings: [], total: 0, configured: true };
  }

  const listings = (data as unknown as ListingWithDetails[]).map((item) => ({
    ...sortListingImages(item),
    is_favorited: favIds.has(item.id),
  }));

  return { listings, total: count ?? listings.length, configured: true };
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  if (!isSupabaseConfigured()) return {};
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select("category")
    .in("status", ["Available", "Reserved"]);

  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const cat = row.category as string;
    counts[cat] = (counts[cat] ?? 0) + 1;
  }
  return counts;
}

export async function getListingById(
  id: string,
  currentUserId?: string
): Promise<ListingWithDetails | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();

  const [{ data, error }, favIds] = await Promise.all([
    supabase.from("listings").select(LISTING_SELECT).eq("id", id).maybeSingle(),
    getUserFavoriteIds(currentUserId),
  ]);

  if (error || !data) return null;

  const listing = data as unknown as ListingWithDetails;
  return {
    ...sortListingImages(listing),
    is_favorited: favIds.has(listing.id),
  };
}

export async function getSimilarListings(
  listing: ListingWithDetails,
  currentUserId?: string
): Promise<ListingWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();

  const [{ data }, favIds] = await Promise.all([
    supabase
      .from("listings")
      .select(LISTING_SELECT)
      .neq("id", listing.id)
      .in("status", ["Available", "Reserved"])
      .or(`category.eq.${listing.category},listing_type.eq.${listing.listing_type}`)
      .order("created_at", { ascending: false })
      .limit(8),
    getUserFavoriteIds(currentUserId),
  ]);

  if (!data) return [];

  const targetPrice = Number(listing.price) || 0;
  return (data as unknown as ListingWithDetails[])
    .sort((a, b) => {
      const aCatMatch = a.category === listing.category ? 0 : 1;
      const bCatMatch = b.category === listing.category ? 0 : 1;
      if (aCatMatch !== bCatMatch) return aCatMatch - bCatMatch;
      return (
        Math.abs(Number(a.price) - targetPrice) -
        Math.abs(Number(b.price) - targetPrice)
      );
    })
    .slice(0, 4)
    .map((item) => ({
      ...sortListingImages(item),
      is_favorited: favIds.has(item.id),
    }));
}

export async function getSellerOtherListings(
  sellerId: string,
  excludeListingId: string,
  currentUserId?: string
): Promise<ListingWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();

  const [{ data }, favIds] = await Promise.all([
    supabase
      .from("listings")
      .select(LISTING_SELECT)
      .eq("user_id", sellerId)
      .neq("id", excludeListingId)
      .in("status", ["Available", "Reserved"])
      .order("created_at", { ascending: false })
      .limit(4),
    getUserFavoriteIds(currentUserId),
  ]);

  return ((data as unknown as ListingWithDetails[]) ?? []).map((item) => ({
    ...sortListingImages(item),
    is_favorited: favIds.has(item.id),
  }));
}

export async function getPublicSellerProfile(sellerId: string): Promise<{
  seller: PublicProfile | null;
  listings: ListingWithDetails[];
}> {
  if (!isSupabaseConfigured()) return { seller: null, listings: [] };
  const supabase = await createClient();

  const [{ data: seller }, { data: listings }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, full_name, avatar_url, college_name, campus, contact_preference, is_demo, created_at"
      )
      .eq("id", sellerId)
      .maybeSingle(),
    supabase
      .from("listings")
      .select(LISTING_SELECT)
      .eq("user_id", sellerId)
      .in("status", ["Available", "Reserved", "Sold"])
      .order("created_at", { ascending: false }),
  ]);

  return {
    seller: (seller as PublicProfile | null) ?? null,
    listings: ((listings as unknown as ListingWithDetails[]) ?? []).map(
      sortListingImages
    ),
  };
}

export async function getSavedFavorites(
  userId: string
): Promise<FavoriteWithListing[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();

  const { data } = await supabase
    .from("favorites")
    .select(
      `
      id,
      user_id,
      listing_id,
      created_at,
      listings:listing_id (${LISTING_SELECT})
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return ((data as unknown as FavoriteWithListing[]) ?? []).map((fav) => ({
    ...fav,
    listings: fav.listings
      ? { ...sortListingImages(fav.listings), is_favorited: true }
      : null,
  }));
}

export async function getMyListings(
  userId: string
): Promise<ListingWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select(LISTING_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return ((data as unknown as ListingWithDetails[]) ?? []).map(
    sortListingImages
  );
}

export async function getMyEnquiries(userId: string): Promise<{
  received: EnquiryWithDetails[];
  sent: EnquiryWithDetails[];
}> {
  if (!isSupabaseConfigured()) return { received: [], sent: [] };
  const supabase = await createClient();

  const ENQUIRY_SELECT = `
    id,
    listing_id,
    seller_id,
    buyer_id,
    message,
    offer_price,
    seller_response,
    status,
    created_at,
    updated_at,
    listings:listing_id (
      id,
      title,
      price,
      listing_type,
      status,
      listing_images (id, listing_id, image_url, sort_order, created_at)
    ),
    buyer:buyer_id (
      id,
      full_name,
      avatar_url,
      college_name,
      campus,
      contact_preference,
      is_demo,
      created_at
    ),
    seller:seller_id (
      id,
      full_name,
      avatar_url,
      college_name,
      campus,
      contact_preference,
      is_demo,
      created_at
    )
  `;

  const [{ data: received }, { data: sent }] = await Promise.all([
    supabase
      .from("enquiries")
      .select(ENQUIRY_SELECT)
      .eq("seller_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("enquiries")
      .select(ENQUIRY_SELECT)
      .eq("buyer_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  return {
    received: (received as unknown as EnquiryWithDetails[]) ?? [],
    sent: (sent as unknown as EnquiryWithDetails[]) ?? [],
  };
}

export async function getMyNotifications(
  userId: string
): Promise<NotificationItem[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as NotificationItem[]) ?? [];
}

export async function getDashboardStats(
  userId: string
): Promise<DashboardStats> {
  if (!isSupabaseConfigured()) {
    return {
      activeListings: 0,
      soldItems: 0,
      reservedItems: 0,
      totalEnquiriesReceived: 0,
      pendingOffers: 0,
      savedListings: 0,
    };
  }
  const supabase = await createClient();

  const [
    { data: myListings },
    { data: receivedEnquiries },
    { count: savedCount },
  ] = await Promise.all([
    supabase.from("listings").select("status").eq("user_id", userId),
    supabase
      .from("enquiries")
      .select("status, offer_price")
      .eq("seller_id", userId),
    supabase
      .from("favorites")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
  ]);

  const listings = myListings ?? [];
  const enquiries = receivedEnquiries ?? [];

  return {
    activeListings: listings.filter((l) => l.status === "Available").length,
    soldItems: listings.filter((l) => l.status === "Sold").length,
    reservedItems: listings.filter((l) => l.status === "Reserved").length,
    totalEnquiriesReceived: enquiries.length,
    pendingOffers: enquiries.filter((e) => e.status === "Pending").length,
    savedListings: savedCount ?? 0,
  };
}
