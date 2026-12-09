import Link from "next/link";
import {
  Armchair,
  ArrowUpRight,
  Backpack,
  BookOpen,
  Dumbbell,
  Laptop,
  Package,
  PenTool,
  Shirt,
  type LucideIcon,
} from "lucide-react";
import { CATEGORY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ListingCategory } from "@/types/database";

const CATEGORY_ICONS: Record<ListingCategory, LucideIcon> = {
  Books: BookOpen,
  Electronics: Laptop,
  Furniture: Armchair,
  Stationery: PenTool,
  Clothing: Shirt,
  Sports: Dumbbell,
  Accessories: Backpack,
  Other: Package,
};

interface CategoryCardProps {
  category: ListingCategory;
  count?: number;
}

export function CategoryCard({ category, count }: CategoryCardProps) {
  const Icon = CATEGORY_ICONS[category];
  const meta = CATEGORY_META[category];

  return (
    <Link
      href={`/categories/${meta.slug}`}
      className="group relative flex flex-col justify-between rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6CEC2] hover:shadow-[0_12px_28px_rgba(28,25,23,0.07)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105",
            meta.accentClass
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex items-center gap-1.5">
          {typeof count === "number" && (
            <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-stone-600">
              {count}
            </span>
          )}
          <ArrowUpRight className="h-4 w-4 text-stone-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C84B31]" />
        </div>
      </div>
      <div className="mt-4">
        <h3 className="font-semibold tracking-[-0.01em] text-stone-900 transition-colors group-hover:text-[#C84B31]">
          {category}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
          {meta.description}
        </p>
      </div>
    </Link>
  );
}
