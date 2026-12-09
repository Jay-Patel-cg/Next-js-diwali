import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-[-0.005em] transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-stone-900 text-stone-50",
        secondary: "border-[#F2D5CD] bg-[#FDF1ED] text-[#9F351F]",
        lavender: "border-amber-200 bg-amber-50 text-amber-800",
        success: "border-green-200 bg-green-50 text-green-800",
        warning: "border-orange-200 bg-orange-50 text-orange-800",
        destructive: "border-rose-200 bg-rose-50 text-rose-700",
        outline: "border-[#E2DCD2] bg-white text-stone-700",
        muted: "border-stone-200 bg-stone-100 text-stone-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
