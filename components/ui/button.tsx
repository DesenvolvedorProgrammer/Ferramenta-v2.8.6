import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:ring-offset-1 focus-visible:ring-offset-surface-lowest disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default:
          "border border-primary/40 bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:brightness-110 active:scale-95",
        secondary:
          "border border-surface-bright bg-surface-medium/70 text-text-primary shadow-[inset_0_1px_0_rgba(255,255,255,.04)] hover:border-primary/30 hover:bg-surface-medium hover:text-white active:scale-[0.98]",
        ghost:
          "text-text-muted hover:bg-surface-medium/70 hover:text-text-primary active:scale-[0.98]",
        outline:
          "border border-surface-bright bg-transparent text-text-primary hover:border-primary/35 hover:bg-primary/10 active:scale-[0.98]",
        danger:
          "border border-error/25 bg-error/10 text-red-200 hover:border-error/45 hover:bg-error/15 active:scale-[0.98]",
        success:
          "border border-success/25 bg-success/10 text-emerald-200 hover:border-success/45 hover:bg-success/15 active:scale-[0.98]",
      },
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-8 text-base",
        icon: "h-9 w-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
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
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
