"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";

type Rail = { top: number; height: number };

/**
 * Vertical rail drawn from the first to the last `[data-node]` of the list.
 * The accent line follows the reading position and lights up each node it reaches.
 */
export function TimelineRail({ children, className }: { children: ReactNode; className?: string }) {
  const listRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [rail, setRail] = useState<Rail>({ top: 0, height: 0 });

  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 0.62", "end 0.62"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const nodes = list.querySelectorAll<HTMLElement>("[data-node]");
      if (nodes.length === 0) return;
      const listTop = list.getBoundingClientRect().top;
      const first = nodes[0].getBoundingClientRect();
      const last = nodes[nodes.length - 1].getBoundingClientRect();
      const top = first.top + first.height / 2 - listTop;
      const bottom = last.top + last.height / 2 - listTop;
      setRail({ top, height: Math.max(0, bottom - top) });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(progress, "change", (value) => {
    const list = listRef.current;
    if (!list || rail.height === 0) return;
    const listTop = list.getBoundingClientRect().top;
    list.querySelectorAll<HTMLElement>("[data-node]").forEach((node) => {
      const rect = node.getBoundingClientRect();
      const position = (rect.top + rect.height / 2 - listTop - rail.top) / rail.height;
      node.toggleAttribute("data-active", value > 0.001 && value >= position - 0.002);
    });
  });

  return (
    <div className={className}>
      <div className="relative">
        <div
          ref={railRef}
          aria-hidden="true"
          className="timeline-rail pointer-events-none absolute w-px bg-ediv-border"
          style={{ top: rail.top, height: rail.height }}
        >
          <motion.div className="absolute inset-0 origin-top bg-ediv-accent" style={{ scaleY: progress }} />
        </div>
        <ol ref={listRef} className="relative">
          {children}
        </ol>
      </div>
    </div>
  );
}
