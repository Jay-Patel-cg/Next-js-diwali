"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, CONDITIONS, LISTING_TYPES } from "@/lib/constants";

interface FilterSidebarProps {
  hideCategory?: boolean;
}

export function FilterSidebar({ hideCategory = false }: FilterSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "All";
  const currentCondition = searchParams.get("condition") || "All";
  const currentType = searchParams.get("listingType") || "All";
  const currentStatus = searchParams.get("status") || "All";
  const currentSort = searchParams.get("sort") || "newest";
  const currentMin = searchParams.get("minPrice") || "";
  const currentMax = searchParams.get("maxPrice") || "";
  const currentLocation = searchParams.get("location") || "";
  const currentQuery = searchParams.get("q") || "";

  const [minPrice, setMinPrice] = useState(currentMin);
  const [maxPrice, setMaxPrice] = useState(currentMax);
  const [location, setLocation] = useState(currentLocation);

  const updateParam = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "All") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    }
    params.delete("page");
    const qs = params.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`);
  };

  const clearAllFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setLocation("");
    router.push(pathname);
  };

  const activeFilters: { key: string; label: string }[] = [];
  if (currentQuery) activeFilters.push({ key: "q", label: `Search: "${currentQuery}"` });
  if (!hideCategory && currentCategory !== "All")
    activeFilters.push({ key: "category", label: currentCategory });
  if (currentType !== "All")
    activeFilters.push({ key: "listingType", label: currentType });
  if (currentCondition !== "All")
    activeFilters.push({ key: "condition", label: currentCondition });
  if (currentStatus !== "All")
    activeFilters.push({ key: "status", label: currentStatus });
  if (currentMin)
    activeFilters.push({ key: "minPrice", label: `Min ₹${currentMin}` });
  if (currentMax)
    activeFilters.push({ key: "maxPrice", label: `Max ₹${currentMax}` });
  if (currentLocation)
    activeFilters.push({ key: "location", label: `Campus: ${currentLocation}` });

  return (
    <aside className="space-y-5 rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#C84B31]" />
          <h2 className="text-sm font-semibold text-stone-900">Filters</h2>
        </div>
        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C84B31] hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {activeFilters.map((f) => (
            <Badge
              key={f.key}
              variant="secondary"
              className="gap-1 pr-1.5 text-[11px]"
            >
              <span>{f.label}</span>
              <button
                type="button"
                aria-label={`Remove ${f.label}`}
                onClick={() => updateParam({ [f.key]: null })}
                className="rounded-full p-0.5 hover:bg-[#F5CFC6] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Sort by</Label>
          <Select
            value={currentSort}
            onValueChange={(val) => updateParam({ sort: val })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="relevance">Relevance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {!hideCategory && (
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select
              value={currentCategory}
              onValueChange={(val) => updateParam({ category: val })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-1.5">
          <Label>Listing type</Label>
          <Select
            value={currentType}
            onValueChange={(val) => updateParam({ listingType: val })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Types</SelectItem>
              {LISTING_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Condition</Label>
          <Select
            value={currentCondition}
            onValueChange={(val) => updateParam({ condition: val })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Any Condition</SelectItem>
              {CONDITIONS.map((cond) => (
                <SelectItem key={cond} value={cond}>
                  {cond}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Availability</Label>
          <Select
            value={currentStatus}
            onValueChange={(val) => updateParam({ status: val })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">Available, Reserved & Sold</SelectItem>
              <SelectItem value="Available">Available Only</SelectItem>
              <SelectItem value="Reserved">Reserved</SelectItem>
              <SelectItem value="Sold">Sold</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Price range (₹)</Label>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <Input
              type="number"
              min={0}
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-location">Campus / Hostel</Label>
          <Input
            id="filter-location"
            placeholder="e.g. Library, Hostel"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() =>
            updateParam({
              minPrice: minPrice.trim() || null,
              maxPrice: maxPrice.trim() || null,
              location: location.trim() || null,
            })
          }
        >
          Apply Range & Location
        </Button>
      </div>
    </aside>
  );
}
