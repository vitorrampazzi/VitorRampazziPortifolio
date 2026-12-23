"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { about } from "@/content/about";
import { GrowthEngine } from "./engine";
import { GrowthContext, type GrowthControls } from "./growth-context";
import { Portrait } from "./Portrait";
import { RingArt } from "./RingArt";
import { TreeCanvas } from "./TreeCanvas";

/**
 * Wraps the first sections of the home page with one continuous drawing.
 * On wide screens the ring stays pinned beside the text: it opens with the
 * portrait, turns it into a seed and grows one limb per layer of skills.
 * Narrow screens show the portrait in the hero and the tree above the skills.
 */
export function GrowthScene({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GrowthEngine | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const engine = new GrowthEngine(rootRef.current);
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, []);

  const controls = useMemo<GrowthControls>(
    () => ({
      setFilter: (filter) => engineRef.current?.setFilter(filter),
      setHighlight: (skill) => engineRef.current?.setHighlight(skill),
    }),
    [],
  );

  return (
    <GrowthContext value={controls}>
      <div ref={rootRef} className="relative overflow-x-clip">
        <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
          <div className="container-site grid h-full grid-cols-12 gap-x-8">
            <div className="col-span-6 col-start-7 h-full">
              <div className="sticky top-[4.5rem] flex h-[calc(100svh-4.5rem)] items-center justify-center">
                <div data-stage="pinned" className="stage w-[min(100%,38rem,100svh-10rem)]">
                  <RingArt ground facts={about.facts.length} />
                  <Portrait />
                  <TreeCanvas labels />
                </div>
              </div>
            </div>
          </div>
        </div>
        {children}
      </div>
    </GrowthContext>
  );
}
