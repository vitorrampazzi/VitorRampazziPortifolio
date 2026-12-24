"use client";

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

let distance: IntersectionObserver | undefined;

/** Each animated element is a layer the phone updates in every frame: turns off the ones more than a screen away. */
function restWhenFar(element: HTMLElement | null) {
  if (!element) return;
  distance ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-far", !isIntersecting);
    },
    { rootMargin: "100% 0px" },
  );
  distance.observe(element);
  return () => distance?.unobserve(element);
}

/**
 * Reveals content in step with the scroll (CSS scroll-driven animation, see
 * `.reveal` in globals.css). The animation needs no JavaScript, and browsers
 * without support, like visitors who prefer less motion, simply see the content.
 */
export function Reveal({ children, className, variant = "rise", delay = 0, as: Element = "div" }: RevealProps) {
  return (
    <Element
      ref={restWhenFar}
      className={cn("reveal", `reveal-${variant}`, className)}
      style={delay ? ({ "--lag": delay } as CSSProperties) : undefined}
    >
      {children}
    </Element>
  );
}
