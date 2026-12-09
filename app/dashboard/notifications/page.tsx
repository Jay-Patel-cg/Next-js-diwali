import { redirect } from "next/navigation";
import { NotificationsList } from "@/components/dashboard/notifications-list";
import {
  getCurrentUserAndProfile,
  getMyNotifications,
} from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function DashboardNotificationsPage() {
  const { user } = await getCurrentUserAndProfile();
  if (!user) redirect("/login?next=/dashboard/notifications");

  const notifications = await getMyNotifications(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Database-backed updates for enquiries, offers, and saved item status
          changes.
        </p>
      </div>

      <NotificationsList initialNotifications={notifications} />
    </div>
  );
}
