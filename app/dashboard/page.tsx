import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Inbox,
  IndianRupee,
  Package,
  PlusCircle,
} from "lucide-react";
import { StatisticsCard } from "@/components/dashboard/statistics-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getCurrentUserAndProfile,
  getDashboardStats,
  getMyEnquiries,
  getMyListings,
} from "@/lib/data/marketplace";
import { formatINR, formatRelativeDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const { user, profile } = await getCurrentUserAndProfile();
  if (!user) redirect("/login?next=/dashboard");

  const [stats, myListings, { received }] = await Promise.all([
    getDashboardStats(user.id),
    getMyListings(user.id),
    getMyEnquiries(user.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900">
            Welcome back, {profile?.full_name || "Student"}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Manage your listings, track offers, and follow campus enquiries.
          </p>
        </div>
        <Button asChild className="rounded-full px-5">
          <Link href="/sell">
            <PlusCircle className="h-4 w-4" />
            Sell an Item
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatisticsCard
          label="Active Listings"
          value={stats.activeListings}
          icon={Package}
          tone="terracotta"
        />
        <StatisticsCard
          label="Sold Items"
          value={stats.soldItems}
          icon={CheckCircle2}
          tone="green"
        />
        <StatisticsCard
          label="Reserved Items"
          value={stats.reservedItems}
          icon={Clock}
          tone="amber"
        />
        <StatisticsCard
          label="Total Enquiries Received"
          value={stats.totalEnquiriesReceived}
          icon={Inbox}
          tone="espresso"
        />
        <StatisticsCard
          label="Pending Offers"
          value={stats.pendingOffers}
          icon={IndianRupee}
          tone="amber"
        />
        <StatisticsCard
          label="Saved Listings"
          value={stats.savedListings}
          icon={Heart}
          tone="terracotta"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Recent Listings</CardTitle>
              <CardDescription>Your latest published items</CardDescription>
            </div>
            <Link
              href="/dashboard/listings"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C84B31] hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {myListings.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">
                No listings created yet.
              </p>
            ) : (
              myListings.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/marketplace/${item.id}`}
                  className="flex items-center justify-between rounded-xl border border-[#F0ECE4] p-3 transition-colors hover:bg-[#FAF8F5]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {item.title}
                    </p>
                    <p className="text-xs text-stone-500">
                      {item.listing_type === "Free"
                        ? "FREE"
                        : formatINR(item.price)}{" "}
                      · {formatRelativeDate(item.created_at)}
                    </p>
                  </div>
                  <Badge variant="outline">{item.status}</Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Recent Enquiries</CardTitle>
              <CardDescription>
                Latest messages from interested buyers
              </CardDescription>
            </div>
            <Link
              href="/dashboard/enquiries"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C84B31] hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {received.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">
                No enquiries received yet.
              </p>
            ) : (
              received.slice(0, 4).map((enq) => (
                <Link
                  key={enq.id}
                  href="/dashboard/enquiries"
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#F0ECE4] p-3 transition-colors hover:bg-[#FAF8F5]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {enq.listings?.title || "Listing"}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {enq.buyer?.full_name || "Student"}: {enq.message}
                    </p>
                  </div>
                  <Badge
                    variant={
                      enq.status === "Pending"
                        ? "warning"
                        : enq.status === "Accepted"
                        ? "success"
                        : "outline"
                    }
                  >
                    {enq.status}
                  </Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
