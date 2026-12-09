"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/actions/notifications";
import { formatRelativeDate } from "@/lib/utils";
import type { NotificationItem } from "@/types/database";

interface NotificationDropdownProps {
  notifications: NotificationItem[];
  unreadCount: number;
}

export function NotificationDropdown({
  notifications,
  unreadCount,
}: NotificationDropdownProps) {
  const [items, setItems] = useState(notifications);
  const [unread, setUnread] = useState(unreadCount);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleMarkAll = () => {
    startTransition(async () => {
      const res = await markAllNotificationsReadAction();
      if (res.success) {
        setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
        setUnread(0);
        router.refresh();
      }
    });
  };

  const handleClickItem = (item: NotificationItem) => {
    if (!item.is_read) {
      startTransition(async () => {
        await markNotificationReadAction(item.id);
        setItems((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
        );
        setUnread((prev) => Math.max(0, prev - 1));
      });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          className="relative rounded-full"
        >
          <Bell className="h-5 w-5 text-stone-600" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#C84B31] px-1 text-[10px] font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownMenuLabel className="p-0 text-sm font-semibold text-stone-900">
            Notifications
          </DropdownMenuLabel>
          {unread > 0 && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleMarkAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C84B31] hover:text-[#9F351F] cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator />
        {items.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-stone-500">
            No notifications yet.
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto">
            {items.slice(0, 6).map((item) => (
              <DropdownMenuItem key={item.id} asChild>
                <Link
                  href={
                    item.related_enquiry_id
                      ? "/dashboard/enquiries"
                      : item.related_listing_id
                      ? `/marketplace/${item.related_listing_id}`
                      : "/dashboard/notifications"
                  }
                  onClick={() => handleClickItem(item)}
                  className="flex flex-col items-start gap-0.5 py-2.5"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-900">
                      {item.title}
                    </span>
                    {!item.is_read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#C84B31]" />
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-stone-500">
                    {item.message}
                  </p>
                  <span className="text-[11px] text-stone-400">
                    {formatRelativeDate(item.created_at)}
                  </span>
                </Link>
              </DropdownMenuItem>
            ))}
          </div>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link
            href="/dashboard/notifications"
            className="justify-center text-xs font-medium text-[#C84B31]"
          >
            View all notifications
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
