"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { about } from "@/content/about";
import { GrowthEngine } from "./engine";
import { GrowthContext, type GrowthControls } from "./growth-context";
import { Portrait } from "./Portrait";
import { RingArt } from "./RingArt";
import { TreeCanvas } from "./TreeCanvas";

/**
 * Wraps the first sections of the home page with one continuous drawing: the
 * ring opens with the portrait, turns it into a seed and grows one limb per
 * layer of skills.
 *
 * It stays pinned beside the text on wide screens and on phones held sideways.
 * Everywhere else it is docked at the top, on a panel the text slides under
 * (`.stage-*` in globals.css).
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
      <div ref={rootRef} className="growth-scene relative overflow-x-clip">
        <div className="pointer-events-none absolute inset-0 z-20">
          {/* Tells the header it is over the panel, until the panel leaves with the end of the scene. */}
          <span aria-hidden="true" data-header-theme="stage" className="absolute inset-x-0 bottom-[var(--dock)] top-0" />
          <div className="h-full side:container-site side:grid side:grid-cols-12 side:gap-x-8">
            <div className="h-full side:col-span-6 side:col-start-7">
              <div data-dock="" className="stage-dock">
                <span aria-hidden="true" data-dock-panel="" className="stage-panel" />
                <div data-dock-frame="" className="stage-frame">
                  <div data-stage="" className="stage">
                    <RingArt ground facts={about.facts.length} />
                    <Portrait />
                    <TreeCanvas />
                  </div>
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
