import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { CATEGORIES, CATEGORY_META } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#E7E1D8] bg-white pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C84B31] text-white">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-[-0.02em] text-stone-900">
                Campus<span className="text-[#C84B31]">Swap</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-500">
              A curated student-to-student marketplace to buy, sell, exchange,
              and pass along campus essentials affordably.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-stone-400">
              Marketplace
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>
                <Link href="/marketplace" className="hover:text-[#C84B31]">
                  Browse All Listings
                </Link>
              </li>
              <li>
                <Link
                  href="/marketplace?listingType=Free"
                  className="hover:text-[#C84B31]"
                >
                  Free Giveaways
                </Link>
              </li>
              <li>
                <Link
                  href="/marketplace?listingType=Exchange"
                  className="hover:text-[#C84B31]"
                >
                  Student Exchanges
                </Link>
              </li>
              <li>
                <Link href="/sell" className="hover:text-[#C84B31]">
                  Sell an Item
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-stone-400">
              Categories
            </h4>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-stone-600">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/categories/${CATEGORY_META[category].slug}`}
                    className="hover:text-[#C84B31]"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-stone-400">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>
                <Link href="/dashboard" className="hover:text-[#C84B31]">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-[#C84B31]">
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/enquiries"
                  className="hover:text-[#C84B31]"
                >
                  Enquiries & Offers
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#C84B31]">
                  Profile Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#F0ECE4] pt-6 text-xs text-stone-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CampusSwap. Crafted for student communities.</p>
          <p>Always meet in safe, well-lit campus spaces for exchanges.</p>
        </div>
      </div>
    </footer>
  );
}
