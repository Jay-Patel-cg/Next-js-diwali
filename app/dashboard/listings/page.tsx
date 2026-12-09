import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { MyListingsManager } from "@/components/dashboard/my-listings-manager";
import { Button } from "@/components/ui/button";
import { getCurrentUserAndProfile, getMyListings } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function DashboardListingsPage() {
  const { user } = await getCurrentUserAndProfile();
  if (!user) redirect("/login?next=/dashboard/listings");

  const listings = await getMyListings(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Edit details, mark items as reserved or sold, or pause inactive
            listings.
          </p>
        </div>
        <Button asChild className="rounded-full px-5">
          <Link href="/sell">
            <PlusCircle className="h-4 w-4" />
            New Listing
          </Link>
        </Button>
      </div>

      <MyListingsManager initialListings={listings} />
    </div>
  );
}
