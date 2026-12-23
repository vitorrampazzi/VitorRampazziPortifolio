"use client";

import { useRef } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useScrollProgress } from "@/lib/use-scroll-progress";

/**
 * Paragraph whose words gain contrast as it scrolls into the reading area.
 * Reduced motion and no-JS fallbacks show it at full opacity (see globals.css).
 */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const progress = useMotionValue(0);
  useScrollProgress({ target: ref, from: [0, 0.9], to: [1, 0.55] }, (value) => progress.set(value));
  const words = text.split(" ");

  return (
    <p ref={ref} className={className} data-scroll-words="">
      {words.map((word, index) => (
        <Word key={`${word}-${index}`} progress={progress} start={index / words.length} end={(index + 1) / words.length}>
          {word}
        </Word>
      ))}
    </p>
  );
}

function Word({
  children,
  progress,
  start,
  end,
}: {
  children: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{" "}
    </>
  );
}
