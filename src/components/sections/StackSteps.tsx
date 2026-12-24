"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion } from "motion/react";
import { useGrowth, type SkillFilter } from "@/components/growth/growth-context";
import { LeafMark } from "@/components/ui/LeafMark";
import type { SkillGroup, SkillLayer } from "@/content/types";
import { cn } from "@/lib/cn";

type StackStepsProps = {
  layers: SkillLayer[];
  filters: { id: SkillFilter; label: string }[];
};

const groupLabel: Record<SkillGroup, string> = {
  salesforce: "Salesforce",
  fundamentos: "Fundamentos",
};

/** Share of the step's growth at which each skill sprouts; read by growth/engine.ts. */
const sproutAt = (index: number, count: number) => (0.12 + (index / count) * 0.46).toFixed(3);

/** How long a tapped skill stays lit on the tree, in milliseconds. */
const TAP_HIGHLIGHT = 2600;

/** Lights up a skill on the tree while the mouse is over its name, or for a moment after a tap. */
function useSkillHighlight() {
  const { setHighlight } = useGrowth();
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const light = (skill: string | null, duration = 0) => {
    window.clearTimeout(timer.current);
    setHighlight(skill);
    if (duration) timer.current = window.setTimeout(() => setHighlight(null), duration);
  };
  const isMouse = (event: PointerEvent) => event.pointerType === "mouse";

  return (skill: string) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (isMouse(event)) light(skill);
    },
    onPointerLeave: (event: PointerEvent) => {
      if (isMouse(event)) light(null);
    },
    // Never sent when the finger scrolls the page, only on a tap.
    onPointerUp: (event: PointerEvent) => {
      if (!isMouse(event)) light(skill, TAP_HIGHLIGHT);
    },
  });
}

export function StackSteps({ layers, filters }: StackStepsProps) {
  const highlight = useSkillHighlight();

  return (
    <ol>
      {layers.map((layer) => (
        <li key={layer.id} data-growth="step" className="growth-step">
          <span aria-hidden="true" data-step-fill="" className="growth-step-fill" />
          <h3 className="text-step">{layer.name}</h3>
          <p className="mt-2 text-ediv-muted">{layer.description}</p>
          <ul className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2 sideways:grid-cols-1">
            {layer.skills.map((skill, index) => (
              <li
                key={skill.name}
                data-sprout={sproutAt(index, layer.skills.length)}
                className="relative flex gap-3"
                {...highlight(skill.name)}
              >
                <LeafMark data-sprout-leaf="" filled={skill.group === "salesforce"} className="sprout-leaf mt-[0.2em] size-[1.05rem]" />
                <div data-sprout-text="">
                  <p className="font-[620] font-wide leading-snug">
                    {skill.name}
                    <span className="sr-only">, {groupLabel[skill.group]}</span>
                  </p>
                  <p className="mt-0.5 text-[0.95rem] leading-snug text-ediv-muted">{skill.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </li>
      ))}
      <CompleteStep layers={layers} filters={filters} />
    </ol>
  );
}

/** Last step: the whole tree, with a filter by group. */
function CompleteStep({ layers, filters }: StackStepsProps) {
  const { setFilter } = useGrowth();
  const highlight = useSkillHighlight();
  const [filter, select] = useState<SkillFilter>("todas");
  const skills = layers.flatMap((layer) => layer.skills);

  return (
    <li data-growth="step" className="growth-step growth-step-last">
      <h3 className="text-step">A árvore completa</h3>
      <p className="mt-2 max-w-[44ch] text-ediv-muted">
        São {skills.length} tecnologias em {layers.length} camadas. Filtre por grupo e veja onde cada uma aparece.
      </p>

      {/* Uma linha só: ocupa a coluna, reparte a sobra entre os botões e encolhe a letra se faltar espaço. */}
      <div className="@container mt-7">
        <div
          role="group"
          aria-label="Filtrar tecnologias"
          className="flex max-w-[21.5rem] gap-1 overflow-x-auto rounded-[1.75rem] border border-ediv-line bg-ediv-inset p-1 [scrollbar-width:none] @max-[15.3rem]:gap-0"
        >
          {filters.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  select(item.id);
                  setFilter(item.id);
                }}
                className={cn(
                  "relative h-11 shrink-0 grow rounded-full px-1 text-[0.84rem] font-[560] font-wide whitespace-nowrap transition-colors duration-200 sm:text-[0.9rem] @max-[18rem]:text-[0.78rem] @max-[15.3rem]:text-[0.7rem]",
                  selected ? "text-ediv-text" : "text-ediv-muted hover:text-ediv-text",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="stack-filter"
                    className="absolute inset-0 rounded-full bg-ediv-raised"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-7 flex flex-wrap gap-2" aria-label="Todas as tecnologias">
        {skills.map((skill) => {
          const matches = filter === "todas" || skill.group === filter;
          return (
            <li
              key={skill.name}
              {...highlight(skill.name)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border py-1 pl-2 pr-3 text-[0.92rem] transition-colors duration-300",
                matches ? "border-ediv-border bg-ediv-graphic-surface text-ediv-text" : "border-dashed border-ediv-line text-ediv-muted",
              )}
            >
              <LeafMark filled={skill.group === "salesforce"} className="size-3.5" />
              {skill.name}
            </li>
          );
        })}
      </ul>

      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ediv-muted">
        <span className="flex items-center gap-2">
          <LeafMark filled className="size-3.5" />
          {groupLabel.salesforce}
        </span>
        <span className="flex items-center gap-2">
          <LeafMark className="size-3.5" />
          {groupLabel.fundamentos}
        </span>
      </p>
    </li>
  );
}
