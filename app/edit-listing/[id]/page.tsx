import { notFound, redirect } from "next/navigation";
import { ListingForm } from "@/components/listing/listing-form";
import {
  getCurrentUserAndProfile,
  getListingById,
} from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await getCurrentUserAndProfile();

  if (!user) {
    redirect(`/login?next=/edit-listing/${id}`);
  }

  const listing = await getListingById(id, user.id);
  if (!listing) {
    notFound();
  }

  if (listing.user_id !== user.id) {
    redirect(`/marketplace/${id}`);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <ListingForm userId={user.id} initialListing={listing} />
    </div>
  );
}
