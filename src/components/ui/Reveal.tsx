"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

type RevealVariant = "rise" | "wipe" | "line" | "fade";

const variants: Record<RevealVariant, Variants> = {
  rise: { hidden: { opacity: 0, y: 22 }, shown: { opacity: 1, y: 0 } },
  // Negative insets keep descenders and overhangs visible once revealed.
  wipe: {
    hidden: { clipPath: "inset(-15% 102% -25% -2%)" },
    shown: { clipPath: "inset(-15% -2% -25% -2%)" },
  },
  line: { hidden: { scaleX: 0 }, shown: { scaleX: 1 } },
  fade: { hidden: { opacity: 0 }, shown: { opacity: 1 } },
};

const elements = {
  div: motion.div,
  li: motion.li,
  span: motion.span,
  p: motion.p,
};

type RevealProps = {
  children?: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  as?: keyof typeof elements;
};

/**
 * Reveals content once when it enters the viewport.
 * With reduced motion, MotionConfig drops the movement and keeps a short fade.
 */
export function Reveal({
  children,
  className,
  variant = "rise",
  delay = 0,
  duration = 0.8,
  as = "div",
}: RevealProps) {
  const Element = elements[as];
  return (
    <Element
      data-reveal=""
      className={className}
      variants={variants[variant]}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
      style={variant === "line" ? { originX: 0 } : undefined}
    >
      {children}
    </Element>
  );
}
