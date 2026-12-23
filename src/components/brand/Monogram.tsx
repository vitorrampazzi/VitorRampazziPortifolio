import { cn } from "@/lib/cn";
import { monogramStrokes } from "@/lib/monogram";

const glyph = Object.values(monogramStrokes);

export function MonogramGlyph() {
  return glyph.map((stroke) => <path key={stroke} d={stroke} />);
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
