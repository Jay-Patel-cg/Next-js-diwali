"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/listings", label: "My Listings", icon: Package },
  { href: "/dashboard/enquiries", label: "Enquiries & Offers", icon: MessageSquare },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/saved", label: "Saved Items", icon: Heart },
  { href: "/profile", label: "Profile Settings", icon: User },
];

export function DashboardSidebar({
  unreadNotifications = 0,
}: {
  unreadNotifications?: number;
}) {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 space-y-1.5 rounded-2xl border border-[#E7E1D8] bg-white p-3 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
          {LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#FDF1ED] text-[#9F351F]"
                    : "text-stone-600 hover:bg-[#F5F1EB] hover:text-stone-900"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.href === "/dashboard/notifications" &&
                  unreadNotifications > 0 && (
                    <span className="rounded-full bg-[#C84B31] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {unreadNotifications}
                    </span>
                  )}
              </Link>
            );
          })}

          <div className="pt-2">
            <Link
              href="/sell"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#C84B31] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#AE3D26]"
            >
              <PlusCircle className="h-4 w-4" />
              Post New Listing
            </Link>
          </div>
        </div>
      </aside>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {LINKS.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium",
                active
                  ? "border-[#F2D5CD] bg-[#FDF1ED] text-[#9F351F]"
                  : "border-[#E7E1D8] bg-white text-stone-600"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}
