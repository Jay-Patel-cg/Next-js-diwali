"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  PlusCircle,
  ShoppingBag,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationDropdown } from "@/components/shared/notification-dropdown";
import { CATEGORIES, CATEGORY_META } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn, getInitials } from "@/lib/utils";
import type { NotificationItem, Profile } from "@/types/database";

interface NavbarProps {
  user: { id: string; email?: string } | null;
  profile: Profile | null;
  notifications: NotificationItem[];
  unreadNotifications: number;
}

export function Navbar({
  user,
  profile,
  notifications,
  unreadNotifications,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
      active
        ? "bg-stone-900 text-stone-50"
        : "text-stone-600 hover:bg-[#F1ECE4] hover:text-stone-900"
    );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E7E1D8] bg-[#FAF8F5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="group flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C84B31] text-white shadow-[0_2px_6px_rgba(200,75,49,0.28)] transition-transform duration-150 group-hover:scale-105">
                <ShoppingBag className="h-4.5 w-4.5" />
              </div>
              <span className="text-lg font-bold tracking-[-0.02em] text-stone-900">
                Campus<span className="text-[#C84B31]">Swap</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              <Link
                href="/marketplace"
                className={navLinkClass(
                  pathname === "/marketplace" || pathname === "/"
                )}
              >
                Explore
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={navLinkClass(pathname.startsWith("/categories"))}
                  >
                    Categories
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuLabel>Browse Categories</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {CATEGORIES.map((category) => (
                    <DropdownMenuItem key={category} asChild>
                      <Link href={`/categories/${CATEGORY_META[category].slug}`}>
                        {category}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                href="/saved"
                className={navLinkClass(pathname === "/saved")}
              >
                Saved
              </Link>
              <Link
                href="/dashboard/listings"
                className={navLinkClass(pathname === "/dashboard/listings")}
              >
                My Listings
              </Link>
              <Link
                href="/dashboard/enquiries"
                className={navLinkClass(pathname === "/dashboard/enquiries")}
              >
                Enquiries
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
              <Link href="/sell">
                <PlusCircle className="h-4 w-4" />
                Sell an Item
              </Link>
            </Button>

            {user ? (
              <>
                <NotificationDropdown
                  notifications={notifications}
                  unreadCount={unreadNotifications}
                />

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-[#E2DCD2] bg-white p-1 pr-2.5 transition-colors hover:bg-[#F5F1EB] cursor-pointer"
                    >
                      <Avatar className="h-7 w-7">
                        <AvatarImage
                          src={profile?.avatar_url ?? undefined}
                          alt={profile?.full_name ?? "Student"}
                        />
                        <AvatarFallback>
                          {getInitials(profile?.full_name ?? user.email)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden max-w-[110px] truncate text-xs font-medium text-stone-700 md:inline">
                        {profile?.full_name || "My Account"}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-stone-900">
                          {profile?.full_name || "Campus Student"}
                        </span>
                        <span className="truncate text-xs font-normal text-stone-500">
                          {user.email}
                        </span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/listings">
                        <Package className="h-4 w-4" />
                        My Listings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/enquiries">
                        <MessageSquare className="h-4 w-4" />
                        Enquiries & Offers
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/saved">
                        <Heart className="h-4 w-4" />
                        Saved Items
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile">
                        <User className="h-4 w-4" />
                        Edit Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="text-rose-700 focus:bg-rose-50 focus:text-rose-800"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="rounded-full">
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="hidden rounded-full sm:inline-flex">
                  <Link href="/signup">Join</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile floating Sell CTA */}
      <Link
        href="/sell"
        aria-label="Sell an Item"
        className="fixed bottom-20 right-4 z-40 flex h-12 items-center gap-1.5 rounded-full bg-[#C84B31] px-4.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(200,75,49,0.35)] transition-transform hover:bg-[#AE3D26] active:scale-95 lg:hidden"
      >
        <Plus className="h-4 w-4" />
        Sell
      </Link>

      {/* Mobile Bottom Navbar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E7E1D8] bg-[#FAF8F5]/95 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5 py-1.5">
          <Link
            href="/"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium",
              pathname === "/" ? "text-[#C84B31]" : "text-stone-500"
            )}
          >
            <Home className="h-5 w-5" />
            Home
          </Link>
          <Link
            href="/marketplace"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium",
              pathname.startsWith("/marketplace") || pathname.startsWith("/categories")
                ? "text-[#C84B31]"
                : "text-stone-500"
            )}
          >
            <Compass className="h-5 w-5" />
            Explore
          </Link>
          <Link
            href="/saved"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium",
              pathname === "/saved" ? "text-[#C84B31]" : "text-stone-500"
            )}
          >
            <Heart className="h-5 w-5" />
            Saved
          </Link>
          <Link
            href="/dashboard"
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium",
              pathname.startsWith("/dashboard")
                ? "text-[#C84B31]"
                : "text-stone-500"
            )}
          >
            <LayoutDashboard className="h-5 w-5" />
            Activity
          </Link>
          <Link
            href={user ? "/profile" : "/login"}
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium",
              pathname === "/profile" || pathname === "/login"
                ? "text-[#C84B31]"
                : "text-stone-500"
            )}
          >
            <User className="h-5 w-5" />
            Profile
          </Link>
        </div>
      </nav>
    </>
  );
}
