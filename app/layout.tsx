import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SetupBanner } from "@/components/shared/setup-banner";
import {
  getCurrentUserAndProfile,
  getMyNotifications,
} from "@/lib/data/marketplace";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CampusSwap | Student Second-Hand Marketplace",
    template: "%s | CampusSwap",
  },
  description:
    "Buy, sell, exchange, and give away used textbooks, electronics, furniture, and campus essentials with fellow students.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, profile, unreadNotifications, configured } =
    await getCurrentUserAndProfile();
  const notifications = user ? await getMyNotifications(user.id) : [];

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[#FAF8F5] text-stone-900">
        <Navbar
          user={user}
          profile={profile}
          notifications={notifications}
          unreadNotifications={unreadNotifications}
        />
        {!configured && <SetupBanner />}
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
