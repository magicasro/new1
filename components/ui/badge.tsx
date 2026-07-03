import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-vesper-accent/20 text-vesper-accent",
        secondary:
          "border-vesper-border bg-vesper-muted text-vesper-muted-foreground",
        success:
          "border-transparent bg-emerald-900/40 text-emerald-300",
        warning:
          "border-transparent bg-amber-900/40 text-amber-300",
        destructive:
          "border-transparent bg-red-900/40 text-red-300",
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
