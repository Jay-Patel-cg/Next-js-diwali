import { redirect } from "next/navigation";
import { EnquiriesManager } from "@/components/dashboard/enquiries-manager";
import {
  getCurrentUserAndProfile,
  getMyEnquiries,
} from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function DashboardEnquiriesPage() {
  const { user } = await getCurrentUserAndProfile();
  if (!user) redirect("/login?next=/dashboard/enquiries");

  const { received, sent } = await getMyEnquiries(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900">
          Enquiries & Offers
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Respond to incoming buyer offers and track the status of enquiries you
          sent.
        </p>
      </div>

      <EnquiriesManager initialReceived={received} initialSent={sent} />
    </div>
  );
}
