import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

type RevealVariant = "rise" | "wipe" | "line" | "side";

type RevealProps = {
  children?: ReactNode;
  className?: string;
  variant?: RevealVariant;
  /** Position in a group: each unit starts a little later in the scroll. */
  delay?: number;
  as?: "div" | "li" | "span" | "p";
};

/**
 * Reveals content in step with the scroll (CSS scroll-driven animation, see
 * `.reveal` in globals.css). It needs no JavaScript, and browsers without
 * support, like visitors who prefer less motion, simply see the content.
 */
export function Reveal({ children, className, variant = "rise", delay = 0, as: Element = "div" }: RevealProps) {
  return (
    <Element className={cn("reveal", `reveal-${variant}`, className)} style={delay ? ({ "--lag": delay } as CSSProperties) : undefined}>
      {children}
    </Element>
  );
}
