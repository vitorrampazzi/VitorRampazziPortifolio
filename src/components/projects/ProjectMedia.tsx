"use client";

import Link from "next/link";
import { ViewTransition, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { Project } from "@/content/types";
import { cn } from "@/lib/cn";
import { FINE_POINTER, useMediaQuery } from "@/lib/use-media-query";

type ProjectMediaProps = {
  project: Project;
  browser: ReactNode;
  phone?: ReactNode;
  className?: string;
};

/**
 * Screenshots of a project. The browser opens from a circle as it enters the
 * screen, then its page scrolls with the reader (`.case-*` in globals.css). It
 * links to the case page and morphs into its hero.
 */
export function ProjectMedia({ project, browser, phone, className }: ProjectMediaProps) {
  const finePointer = useMediaQuery(FINE_POINTER);
  const [hovering, setHovering] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const labelX = useSpring(pointerX, { stiffness: 420, damping: 36 });
  const labelY = useSpring(pointerY, { stiffness: 420, damping: 36 });

  return (
    <div
      className={cn("relative", phone ? "pb-[14%] pr-[10%]" : null, className)}
      onPointerMove={(event) => {
        if (!finePointer) return;
        const rect = event.currentTarget.getBoundingClientRect();
        pointerX.set(event.clientX - rect.left);
        pointerY.set(event.clientY - rect.top);
      }}
    >
      <div className="relative">
        <span aria-hidden="true" className="case-ring" />
        <Link
          href={`/projetos/${project.slug}`}
          transitionTypes={["nav-forward"]}
          aria-label={`Ver o case ${project.name}`}
          className={cn("case-open group block rounded-[1.25rem]", finePointer && "cursor-none")}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
        >
          <ViewTransition name={`projeto-${project.slug}`} share="morph" default="none">
            <div>{browser}</div>
          </ViewTransition>
        </Link>
      </div>

      {phone ? <div className="case-phone pointer-events-none absolute bottom-0 right-0 w-[27%]">{phone}</div> : null}

      {finePointer ? (
        <motion.span
          aria-hidden="true"
          style={{ x: labelX, y: labelY }}
          className={cn(
            "pointer-events-none absolute left-0 top-0 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ediv-primary px-4 py-2 text-[0.9rem] font-[580] font-wide whitespace-nowrap text-ediv-on-accent shadow-[0_12px_30px_-12px_color-mix(in_srgb,var(--ediv-primary-hover)_80%,transparent)] transition-[opacity,scale] duration-300 ease-out-expo",
            hovering ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
        >
          Ver case
        </motion.span>
      ) : null}
    </div>
  );
}
