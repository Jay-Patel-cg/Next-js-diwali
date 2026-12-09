import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { getCurrentUserAndProfile } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, unreadNotifications } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <DashboardSidebar unreadNotifications={unreadNotifications} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
