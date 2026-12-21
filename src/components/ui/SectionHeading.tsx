import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  id: string;
  title: string;
  children?: ReactNode;
  className?: string;
  inverse?: boolean;
};

export function SectionHeading({ id, title, children, className, inverse = false }: SectionHeadingProps) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-12 lg:gap-8", className)}>
      <Reveal variant="wipe" className="lg:col-span-6">
        <h2 id={id} className="text-title">
          {title}
        </h2>
      </Reveal>
      {children ? (
        <Reveal delay={0.12} className="lg:col-span-5 lg:col-start-8 lg:self-end">
          <p className={cn("text-lead", inverse ? "text-ediv-muted" : "text-ediv-muted")}>{children}</p>
        </Reveal>
      ) : null}
    </div>
  );
}
