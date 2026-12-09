import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD8CE] bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F5CFC6] bg-[#FDF1ED] text-[#C84B31]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold tracking-[-0.01em] text-stone-900">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-stone-500">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild className="mt-5 rounded-full px-6">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      {actionLabel && onAction && !actionHref && (
        <Button onClick={onAction} className="mt-5 rounded-full px-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
