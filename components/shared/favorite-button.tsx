"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { toggleFavoriteAction } from "@/app/actions/favorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  listingId: string;
  initialFavorited?: boolean;
  className?: string;
  showLabel?: boolean;
}

export function FavoriteButton({
  listingId,
  initialFavorited = false,
  className,
  showLabel = false,
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const optimistic = !favorited;
    setFavorited(optimistic);

    startTransition(async () => {
      const result = await toggleFavoriteAction(listingId);
      if (result.error) {
        setFavorited(!optimistic);
        toast.error(result.error);
        if (result.error.toLowerCase().includes("sign in")) {
          router.push(`/login?next=/marketplace/${listingId}`);
        }
        return;
      }

      const nextState = result.favorited ?? optimistic;
      setFavorited(nextState);
      toast.success(
        nextState ? "Saved to your favorites" : "Removed from favorites"
      );
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border transition-all cursor-pointer",
        showLabel
          ? "h-10 px-4 text-sm font-medium"
          : "h-9 w-9 shadow-xs",
        favorited
          ? "border-[#F2C6BC] bg-[#FDF1ED] text-[#C84B31] hover:bg-[#FAE5DE]"
          : "border-[#E7E1D8] bg-[#FAF8F5]/95 text-stone-600 backdrop-blur-xs hover:border-[#F2C6BC] hover:text-[#C84B31]",
        className
      )}
    >
      <Heart
        className={cn(
          "h-4 w-4 transition-transform",
          favorited && "fill-current scale-105"
        )}
      />
      {showLabel && <span>{favorited ? "Saved" : "Save"}</span>}
    </button>
  );
}
