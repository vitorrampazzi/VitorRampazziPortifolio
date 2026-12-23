"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useMotionValueEvent, useSpring } from "motion/react";
import { LeafMark } from "@/components/ui/LeafMark";
import { cn } from "@/lib/cn";
import { useScrollProgress } from "@/lib/use-scroll-progress";

/** Offsets are measured from the first node, in pixels. */
type Rail = { top: number; height: number; nodes: number[]; leaves: number[] };

/** Distance between the leaves of the stem, in pixels. */
const LEAF_GAP = 92;

/**
 * Stem that grows from the first to the last `[data-node]` of the list. It
 * follows the reading position and opens the leaves of each point it reaches.
 */
export function TimelineRail({ children, className }: { children: ReactNode; className?: string }) {
  const listRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [rail, setRail] = useState<Rail>({ top: 0, height: 0, nodes: [], leaves: [] });

  const reading = useMotionValue(0);
  useScrollProgress({ target: railRef, from: [0, 0.66], to: [1, 0.66] }, (value) => reading.set(value));
  const progress = useSpring(reading, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const listTop = list.getBoundingClientRect().top;
      const nodes = Array.from(list.querySelectorAll<HTMLElement>("[data-node]"), (node) => {
        const rect = node.getBoundingClientRect();
        return rect.top + rect.height / 2 - listTop;
      });
      if (nodes.length === 0) return;
      const top = nodes[0];
      const height = Math.max(0, nodes[nodes.length - 1] - top);
      const count = Math.floor(height / LEAF_GAP);
      const leaves = Array.from({ length: count }, (_, index) => ((index + 0.5) * height) / count)
        // Each node already has its own pair of leaves.
        .filter((leaf) => nodes.every((node) => Math.abs(node - top - leaf) > 34));
      setRail({ top, height, nodes: nodes.map((node) => node - top), leaves });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(progress, "change", (value) => {
    if (rail.height === 0) return;
    // The tip opens the leaves just before touching them.
    const tip = value > 0.001 ? value * rail.height + 6 : -1;
    const open = (points: NodeListOf<Element> | undefined, offsets: number[]) =>
      points?.forEach((point, index) => point.toggleAttribute("data-active", offsets[index] <= tip));
    open(listRef.current?.querySelectorAll("[data-node]"), rail.nodes);
    open(railRef.current?.querySelectorAll("[data-leaf]"), rail.leaves);
  });

  return (
    <div className={className}>
      <div className="relative">
        <div ref={railRef} aria-hidden="true" className="timeline-rail" style={{ top: rail.top, height: rail.height }}>
          <motion.div className="timeline-stem" style={{ scaleY: progress }} />
          {rail.leaves.map((leaf, index) => (
            <span key={index} data-leaf="" className="timeline-bud" style={{ top: leaf }}>
              <LeafMark filled className={cn("timeline-leaf", index % 2 === 1 && "timeline-leaf-left")} />
            </span>
          ))}
        </div>
        <ol ref={listRef} className="relative">
          {children}
        </ol>
      </div>
    </div>
  );
}
