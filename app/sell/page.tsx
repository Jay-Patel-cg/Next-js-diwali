import { redirect } from "next/navigation";
import { ListingForm } from "@/components/listing/listing-form";
import { getCurrentUserAndProfile } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function SellPage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login?next=/sell");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <ListingForm
        userId={user.id}
        defaultContactPreference={profile?.contact_preference ?? "in_app"}
      />
    </div>
  );
}
