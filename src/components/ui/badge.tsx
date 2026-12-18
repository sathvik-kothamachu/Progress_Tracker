import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#78a9ff]/35 bg-[#78a9ff]/12 text-[#2563eb] dark:text-[#78a9ff]",
        secondary:
          "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]",
        cyan: "border-[#78a9ff]/35 bg-[#78a9ff]/12 text-[#0284c7] dark:text-[#9cc3ff]",
        emerald:
          "border-[#45c49a]/40 bg-[#45c49a]/12 text-[#0d9468] dark:text-[#45c49a]",
        amber:
          "border-[#e6bd68]/40 bg-[#e6bd68]/12 text-[#b45309] dark:text-[#e6bd68]",
        rose: "border-[#f18b8b]/40 bg-[#f18b8b]/12 text-[#dc2626] dark:text-[#f18b8b]",
        violet:
          "border-[#a78bfa]/35 bg-[#a78bfa]/12 text-[#6d28d9] dark:text-[#c4b5fd]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
