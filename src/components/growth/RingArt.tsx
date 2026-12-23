import { useId } from "react";
import { cn } from "@/lib/cn";

type RingArtProps = {
  className?: string;
  /** Draws the ground where the tree is planted. */
  ground?: boolean;
  /** How many markers to place on the orbit, one per fact of the "Sobre mim" section. */
  facts?: number;
  /** How much of the ring is already filled on the first paint (0–1). */
  filled?: number;
};

const TICKS = Array.from({ length: 72 }, (_, index) => index * 5);

/**
 * Thick ring, thin orbit and a signal going around it: the drawing language of
 * the Escola do Dividendo mark, a tree inside a ring. 1000-unit box, decorative.
 */
export function RingArt({ className, ground = false, facts = 0, filled = 0.05 }: RingArtProps) {
  const id = useId();

  return (
    <>
      <svg
        viewBox="0 0 1000 1000"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={cn("ring-art absolute inset-0 size-full overflow-visible", className)}
      >
        <defs>
          <pattern id={`${id}-grid`} width="43" height="43" x="500" y="500" patternUnits="userSpaceOnUse">
            <path d="M43 0H0V43" className="stroke-ediv-accent" strokeOpacity="0.16" strokeWidth="1.4" />
          </pattern>
          <clipPath id={`${id}-disc`}>
            <circle cx="500" cy="500" r="431" />
          </clipPath>
        </defs>

        <circle cx="500" cy="500" r="431" className="fill-ediv-canvas" />
        <circle cx="500" cy="500" r="431" fill={`url(#${id}-grid)`} />

        {ground ? (
          <g clipPath={`url(#${id}-disc)`}>
            <g data-soil="" className="ring-soil">
              <rect x="60" y="806" width="880" height="140" className="fill-ediv-graphic-surface" />
              <line x1="60" y1="806" x2="940" y2="806" className="stroke-ediv-control-border" strokeWidth="2.4" />
            </g>
          </g>
        ) : null}

        <circle cx="500" cy="500" r="440" className="stroke-ediv-line" strokeWidth="19" />
        {["M500 940A440 440 0 0 1 500 60", "M500 940A440 440 0 0 0 500 60"].map((path) => (
          <path
            key={path}
            data-ring-arc=""
            d={path}
            pathLength={1}
            className="ring-arc stroke-ediv-primary"
            strokeWidth="19"
            strokeDasharray="1 1"
            style={{ strokeDashoffset: 1 - filled }}
          />
        ))}

        <g className="ring-orbit">
          <circle cx="500" cy="500" r="494" className="stroke-ediv-border" strokeWidth="1.6" />
          <g className="stroke-ediv-border" strokeWidth="1.6">
            {TICKS.map((angle) => (
              <line key={angle} x1="500" x2="500" y1="6" y2={angle % 45 === 0 ? 24 : 14} transform={`rotate(${angle} 500 500)`} />
            ))}
          </g>
          {Array.from({ length: facts }, (_, index) => (
            <g key={index} data-fact-node="" className="ring-fact" transform={`rotate(${-116 + index * 17} 500 500)`}>
              <circle cx="500" cy="6" r="13" className="fill-ediv-canvas stroke-ediv-control-border" strokeWidth="2.4" />
              <circle cx="500" cy="6" r="13" className="ring-fact-fill fill-ediv-accent" />
            </g>
          ))}
        </g>
      </svg>
      {/* On its own layer, so the endless turn runs on the GPU and never repaints the ring. */}
      <svg
        viewBox="0 0 1000 1000"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className={cn("ring-signal absolute inset-0 size-full overflow-visible", className)}
      >
        <path d="M296.6 49.8A494 494 0 0 1 500 6" className="stroke-ediv-accent" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="500" cy="6" r="8.5" className="fill-ediv-accent" />
      </svg>
    </>
  );
}
