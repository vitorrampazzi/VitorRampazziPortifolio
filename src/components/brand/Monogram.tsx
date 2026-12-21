import { cn } from "@/lib/cn";

/**
 * VR monogram. The V shares its right stroke with the stem of the R, drawn on
 * a 64-unit grid: cap line y=12, bar y=32, baseline y=52, stem x=28.
 */
export function MonogramGlyph() {
  return (
    <>
      <polygon points="10.33,12 15.67,12 30.5,51.55 30.5,52 25.5,52" />
      <rect x="25.5" y="12" width="5" height="40" />
      <path d="M28 12H40A11.25 11.25 0 0 1 40 34.5H28V29.5H40A6.25 6.25 0 0 0 40 17H28Z" />
      <polygon points="32.875,32 39.125,32 54.125,52 47.875,52" />
    </>
  );
}

type MonogramProps = {
  className?: string;
  /** Accessible name. Omit when the monogram is decorative. */
  title?: string;
};

export function Monogram({ className, title }: MonogramProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("shrink-0", className)}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <MonogramGlyph />
    </svg>
  );
}

const anchors: [number, number][] = [
  [13, 12],
  [28, 12],
  [28, 52],
  [40, 14.5],
  [40, 32],
  [36, 32],
  [51, 52],
];

/**
 * The monogram as a technical drawing: glyph body, centerlines, guides,
 * construction circle and anchor points. Meant for the blueprint surface.
 */
export function MonogramConstruction({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("shrink-0 overflow-visible", className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g className="fill-ediv-accent" opacity="0.16">
        <MonogramGlyph />
      </g>

      <g className="stroke-ediv-accent" strokeOpacity="0.38" strokeDasharray="1 1.4" vectorEffect="non-scaling-stroke">
        <line x1="2" y1="12" x2="62" y2="12" vectorEffect="non-scaling-stroke" />
        <line x1="2" y1="32" x2="62" y2="32" vectorEffect="non-scaling-stroke" />
        <line x1="2" y1="52" x2="62" y2="52" vectorEffect="non-scaling-stroke" />
        <line x1="28" y1="4" x2="28" y2="60" vectorEffect="non-scaling-stroke" />
        <circle cx="40" cy="23.25" r="8.75" vectorEffect="non-scaling-stroke" />
      </g>

      <g className="stroke-ediv-accent" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <line x1="13" y1="12" x2="28" y2="52" vectorEffect="non-scaling-stroke" />
        <line x1="28" y1="12" x2="28" y2="52" vectorEffect="non-scaling-stroke" />
        <path d="M28 14.5H40A8.75 8.75 0 0 1 40 32H28" vectorEffect="non-scaling-stroke" />
        <line x1="36" y1="32" x2="51" y2="52" vectorEffect="non-scaling-stroke" />
        <line x1="40" y1="14.5" x2="44.8" y2="14.5" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />
        <line x1="40" y1="32" x2="44.8" y2="32" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />
      </g>

      <g className="fill-ediv-accent">
        <circle cx="44.8" cy="14.5" r="0.6" />
        <circle cx="44.8" cy="32" r="0.6" />
      </g>

      <g className="fill-ediv-graphic-surface stroke-ediv-accent" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {anchors.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x - 0.85} y={y - 0.85} width="1.7" height="1.7" vectorEffect="non-scaling-stroke" />
        ))}
      </g>

      <g className="stroke-ediv-accent" strokeOpacity="0.7" vectorEffect="non-scaling-stroke">
        <line x1="5" y1="12" x2="5" y2="52" vectorEffect="non-scaling-stroke" />
        <line x1="3.8" y1="12" x2="6.2" y2="12" vectorEffect="non-scaling-stroke" />
        <line x1="3.8" y1="52" x2="6.2" y2="52" vectorEffect="non-scaling-stroke" />
        <line x1="40" y1="23.25" x2="46.2" y2="29.4" strokeDasharray="0.8 0.8" vectorEffect="non-scaling-stroke" />
      </g>

      <g className="fill-ediv-muted" fontFamily="var(--font-mono), monospace" fontSize="2.1">
        <text x="2.2" y="33.2" transform="rotate(-90 2.2 33.2)" textAnchor="middle">
          40
        </text>
        <text x="46.6" y="31.4">r 8,75</text>
        <text x="29.4" y="58.6">x 28</text>
      </g>
    </svg>
  );
}
