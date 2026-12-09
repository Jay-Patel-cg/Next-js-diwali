import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium tracking-[-0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B31]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#C84B31] text-white shadow-[0_1px_2px_rgba(28,25,23,0.12)] hover:bg-[#AE3D26] active:scale-[0.985]",
        dark:
          "bg-stone-900 text-stone-50 shadow-xs hover:bg-stone-800 active:scale-[0.985]",
        destructive:
          "bg-rose-700 text-white shadow-xs hover:bg-rose-800",
        outline:
          "border border-[#E2DCD2] bg-white text-stone-800 shadow-[0_1px_2px_rgba(28,25,23,0.03)] hover:bg-[#F5F1EB] hover:border-stone-300",
        secondary:
          "border border-[#F2D5CD] bg-[#FDF1ED] text-[#9F351F] hover:bg-[#FAE5DE]",
        ghost:
          "text-stone-700 hover:bg-stone-100 hover:text-stone-900",
        link: "text-[#C84B31] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-sm font-semibold",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
