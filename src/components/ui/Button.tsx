import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "inverse" | "outline-inverse" | "text";

const base =
  "group/button relative inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-full text-[0.95rem] font-[580] font-wide tracking-[-0.005em] transition-[background-color,color,border-color,transform] duration-300 ease-out active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary: "px-5 sm:px-6 bg-graphite text-paper hover:bg-cobalt",
  secondary: "px-5 sm:px-6 border border-rule-strong text-graphite hover:border-graphite hover:bg-sheet",
  inverse: "px-5 sm:px-6 bg-white text-cobalt hover:bg-frost",
  "outline-inverse": "px-5 sm:px-6 border border-white/45 text-white hover:border-white hover:bg-white/10",
  text: "px-2 text-graphite underline decoration-rule-strong decoration-1 underline-offset-[6px] hover:decoration-graphite",
};

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** Icon rendered before the label. */
  icon?: ReactNode;
  /** Icon rendered after the label; nudges on hover. */
  trailingIcon?: ReactNode;
  /** Opens in a new tab with safe rel attributes. */
  external?: boolean;
  /** Page transition type for internal navigations. */
  transition?: "nav-forward" | "nav-back";
  ariaLabel?: string;
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
  icon,
  trailingIcon,
  external,
  transition,
  ariaLabel,
}: ButtonLinkProps) {
  const classes = cn(base, variants[variant], className);
  const content = (
    <>
      {icon ? <span className="flex size-[1.1rem] items-center justify-center">{icon}</span> : null}
      <span>{children}</span>
      {trailingIcon ? (
        <span className="flex size-[1.1rem] items-center justify-center transition-transform duration-300 ease-out group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5">
          {trailingIcon}
        </span>
      ) : null}
      {external ? <span className="sr-only"> (abre em nova aba)</span> : null}
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} className={classes} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={classes}
      aria-label={ariaLabel}
      transitionTypes={transition ? [transition] : undefined}
    >
      {content}
    </Link>
  );
}

/** Same box as ButtonLink, drawn as a blueprint: dashed outline, no fill. */
const ghostVariants: Record<Variant, string> = {
  primary: "px-5 sm:px-6 outline outline-1 -outline-offset-1 outline-dashed outline-white/85",
  secondary: "px-5 sm:px-6 border border-dashed border-white/70",
  inverse: "px-5 sm:px-6 outline outline-1 -outline-offset-1 outline-dashed outline-white/85",
  "outline-inverse": "px-5 sm:px-6 border border-dashed border-white/70",
  text: "px-2 underline decoration-dashed decoration-white/60 decoration-1 underline-offset-[6px]",
};

type ButtonGhostProps = Pick<ButtonLinkProps, "children" | "variant" | "className" | "icon" | "trailingIcon">;

export function ButtonGhost({ children, variant = "primary", className, icon, trailingIcon }: ButtonGhostProps) {
  return (
    <span className={cn(base, "text-white", ghostVariants[variant], className)}>
      {icon ? <span className="flex size-[1.1rem] items-center justify-center">{icon}</span> : null}
      <span>{children}</span>
      {trailingIcon ? <span className="flex size-[1.1rem] items-center justify-center">{trailingIcon}</span> : null}
    </span>
  );
}
