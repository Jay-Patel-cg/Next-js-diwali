"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/notifications";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { cn, formatRelativeDate } from "@/lib/utils";
import type { NotificationItem } from "@/types/database";

export function NotificationsList({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const [items, setItems] = useState(initialNotifications);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const unreadCount = items.filter((n) => !n.is_read).length;

  const handleMarkRead = (id: string) => {
    startTransition(async () => {
      const res = await markNotificationReadAction(id);
      if (res.success) {
        setItems((prev) =>
          prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
        );
        router.refresh();
      }
    });
  };

  const handleMarkAll = () => {
    startTransition(async () => {
      const res = await markAllNotificationsReadAction();
      if (res.success) {
        setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
        toast.success("All notifications marked as read");
        router.refresh();
      }
    });
  };

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Bell}
        title="You're all caught up"
        description="Notifications for new enquiries, offers, acceptances, and sold saved items will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <div className="flex items-center justify-between rounded-2xl border border-[#F2D5CD] bg-[#FDF1ED] px-4 py-3">
          <p className="text-sm font-medium text-[#9F351F]">
            You have {unreadCount} unread{" "}
            {unreadCount === 1 ? "notification" : "notifications"}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={handleMarkAll}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        </div>
      )}

      <div className="space-y-2.5">
        {items.map((item) => {
          const href = item.related_enquiry_id
            ? "/dashboard/enquiries"
            : item.related_listing_id
            ? `/marketplace/${item.related_listing_id}`
            : null;

          return (
            <div
              key={item.id}
              className={cn(
                "flex flex-col gap-2 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                item.is_read
                  ? "border-[#E7E1D8] bg-white"
                  : "border-[#F2D5CD] bg-[#FDF1ED]/60"
              )}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.is_read && (
                    <span className="h-2 w-2 rounded-full bg-[#C84B31]" />
                  )}
                  <h3 className="text-sm font-semibold text-stone-900">
                    {item.title}
                  </h3>
                  <span className="text-xs text-stone-400">
                    {formatRelativeDate(item.created_at)}
                  </span>
                </div>
                <p className="text-sm text-stone-600">{item.message}</p>
              </div>

              <div className="flex items-center gap-2">
                {href && (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={href}
                      onClick={() => !item.is_read && handleMarkRead(item.id)}
                    >
                      View
                    </Link>
                  </Button>
                )}
                {!item.is_read && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleMarkRead(item.id)}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
