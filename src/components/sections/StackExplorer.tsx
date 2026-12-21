"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { SkillGroup, SkillLayer } from "@/content/types";
import { cn } from "@/lib/cn";

type Filter = "todas" | SkillGroup;

type StackExplorerProps = {
  layers: SkillLayer[];
  filters: { id: Filter; label: string }[];
};

const groupLabel: Record<SkillGroup, string> = {
  salesforce: "Salesforce",
  fundamentos: "Fundamentos",
};

export function StackExplorer({ layers, filters }: StackExplorerProps) {
  const [filter, setFilter] = useState<Filter>("todas");
  const [focused, setFocused] = useState<string | null>(null);

  const layerMatches = (layer: SkillLayer) =>
    filter === "todas" || layer.skills.some((skill) => skill.group === filter);

  return (
    <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          {/* Uma linha só: em telas estreitas o texto encolhe; se ainda faltar espaço, rola. */}
          <div
            role="group"
            aria-label="Filtrar tecnologias"
            className="inline-flex max-w-full gap-1 overflow-x-auto rounded-[1.5rem] border border-ediv-line bg-ediv-inset p-1 [scrollbar-width:none]"
          >
            {filters.map((item) => {
              const selected = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(item.id)}
                  className={cn(
                    "relative h-10 shrink-0 rounded-full px-3 text-[0.84rem] font-[560] font-wide whitespace-nowrap transition-colors duration-200 max-[21.25rem]:px-2 max-[21.25rem]:text-[0.8rem] sm:px-4 sm:text-[0.9rem]",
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

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ediv-muted">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2 border border-ediv-accent bg-ediv-accent" />
              {groupLabel.salesforce}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2 border border-ediv-accent" />
              {groupLabel.fundamentos}
            </li>
          </ul>

          <StackDiagram
            layers={layers}
            focused={focused}
            isMatch={(layer) => filter !== "todas" && layerMatches(layer)}
            isDim={(layer) => !layerMatches(layer)}
            className="mt-10 hidden w-full max-w-[30rem] md:block"
          />
        </div>
      </div>

      <ol className="border-t border-ediv-border lg:col-span-7">
        {layers.map((layer) => (
          <li
            key={layer.id}
            onPointerEnter={() => setFocused(layer.id)}
            onPointerLeave={() => setFocused((current) => (current === layer.id ? null : current))}
            onFocus={() => setFocused(layer.id)}
            onBlur={() => setFocused(null)}
            className={cn(
              "border-b border-ediv-line py-8 transition-opacity duration-300",
              layerMatches(layer) ? "opacity-100" : "opacity-45",
            )}
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <h3 className="text-subtitle">{layer.name}</h3>
              <p className="text-sm text-ediv-muted">{layer.description}</p>
            </div>
            <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {layer.skills.map((skill) => {
                const visible = filter === "todas" || skill.group === filter;
                return (
                  <li
                    key={skill.name}
                    className={cn("flex gap-3 transition-opacity duration-300", visible ? "opacity-100" : "opacity-35")}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-[0.55em] size-2 shrink-0 border border-ediv-accent",
                        skill.group === "salesforce" && "bg-ediv-accent",
                      )}
                    />
                    <div>
                      <p className="font-[620] font-wide leading-snug">
                        {skill.name}
                        <span className="sr-only">, {groupLabel[skill.group]}</span>
                      </p>
                      <p className="mt-0.5 text-[0.95rem] leading-snug text-ediv-muted">{skill.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* Isometric stack: one plate per layer, top layer drawn last. */
const CX = 124;
const HALF_W = 118;
const HALF_H = 59;
const THICK = 10;
const STEP = 46;
const TOP = 76;

function StackDiagram({
  layers,
  focused,
  isMatch,
  isDim,
  className,
}: {
  layers: SkillLayer[];
  focused: string | null;
  isMatch: (layer: SkillLayer) => boolean;
  isDim: (layer: SkillLayer) => boolean;
  className?: string;
}) {
  const height = TOP + (layers.length - 1) * STEP + HALF_H + THICK + 24;
  const order = layers.map((layer, index) => ({ layer, index })).reverse();

  return (
    <svg viewBox={`0 0 470 ${height}`} className={className} aria-hidden="true" focusable="false">
      {order.map(({ layer, index }) => {
        const y = TOP + index * STEP;
        const active = focused === layer.id;
        const match = isMatch(layer);
        const dim = isDim(layer);
        const top = active
          ? "var(--ediv-primary)"
          : match
            ? "var(--ediv-graphic-surface)"
            : dim
              ? "var(--ediv-canvas)"
              : "var(--ediv-inset)";
        const side = active
          ? "var(--ediv-primary-hover)"
          : match
            ? "var(--ediv-border)"
            : dim
              ? "var(--ediv-canvas)"
              : "var(--ediv-line)";
        const stroke = active
          ? "var(--ediv-on-accent)"
          : match
            ? "var(--ediv-accent)"
            : dim
              ? "var(--ediv-border)"
              : "var(--ediv-muted)";
        return (
          <motion.g
            key={layer.id}
            initial={{ opacity: 0, y: -36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 0.8, delay: 0.1 + (layers.length - index) * 0.07, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.g
              animate={{ y: active ? -14 : 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              style={{ transition: "opacity 0.3s" }}
              opacity={dim ? 0.55 : 1}
            >
              <path
                d={`M${CX - HALF_W},${y} L${CX},${y + HALF_H} L${CX},${y + HALF_H + THICK} L${CX - HALF_W},${y + THICK} Z`}
                fill={side}
                stroke={stroke}
                strokeWidth={1}
                strokeLinejoin="round"
                style={{ transition: "fill 0.3s, stroke 0.3s" }}
              />
              <path
                d={`M${CX},${y + HALF_H} L${CX + HALF_W},${y} L${CX + HALF_W},${y + THICK} L${CX},${y + HALF_H + THICK} Z`}
                fill={side}
                stroke={stroke}
                strokeWidth={1}
                strokeLinejoin="round"
                style={{ transition: "fill 0.3s, stroke 0.3s" }}
              />
              <path
                d={`M${CX},${y - HALF_H} L${CX + HALF_W},${y} L${CX},${y + HALF_H} L${CX - HALF_W},${y} Z`}
                fill={top}
                stroke={stroke}
                strokeWidth={1}
                strokeLinejoin="round"
                style={{ transition: "fill 0.3s, stroke 0.3s" }}
              />
              {active ? (
                <path
                  d={`M${CX - HALF_W * 0.55},${y} L${CX},${y + HALF_H * 0.55} L${CX + HALF_W * 0.55},${y} L${CX},${y - HALF_H * 0.55} Z`}
                  fill="none"
                  stroke="var(--ediv-on-accent)"
                  strokeOpacity={0.55}
                  strokeDasharray="3 3"
                />
              ) : null}
            </motion.g>
          </motion.g>
        );
      })}

      {layers.map((layer, index) => {
        const y = TOP + index * STEP;
        const active = focused === layer.id;
        const dim = isDim(layer);
        return (
          <g key={`${layer.id}-label`} opacity={dim ? 0.45 : 1} style={{ transition: "opacity 0.3s" }}>
            <line
              x1={CX + HALF_W + 6}
              y1={y}
              x2={CX + HALF_W + 34}
              y2={y}
              stroke={active ? "var(--ediv-accent)" : "var(--ediv-border)"}
              strokeDasharray="2 3"
            />
            <rect
              x={CX + HALF_W + 2}
              y={y - 2}
              width={4}
              height={4}
              fill={active ? "var(--ediv-accent)" : "var(--ediv-canvas)"}
              stroke={active ? "var(--ediv-accent)" : "var(--ediv-muted)"}
            />
            <text
              x={CX + HALF_W + 40}
              y={y + 3.5}
              fontSize={10.5}
              fontFamily="var(--font-martian), monospace"
              fill={active ? "var(--ediv-accent)" : "var(--ediv-muted)"}
            >
              {layer.name.toLowerCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
