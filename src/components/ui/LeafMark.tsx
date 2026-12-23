import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type LeafMarkProps = ComponentProps<"svg"> & {
  /** Solid leaf; without it, only the outline. */
  filled?: boolean;
};

/** Small leaf used as bullet, legend and timeline detail. Decorative. */
export function LeafMark({ filled = false, className, ...props }: LeafMarkProps) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" {...props} className={cn("shrink-0", className)}>
      <path
        d="M3.2 16.8C2.4 8.2 7.6 2.8 17 3c.4 9.4-5.2 14.8-13.8 13.8Z"
        className={cn("stroke-ediv-accent", filled ? "fill-ediv-accent" : "fill-ediv-canvas")}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M3.2 16.8 11.6 8.4"
        className={filled ? "stroke-ediv-graphic-surface" : "stroke-ediv-accent"}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
