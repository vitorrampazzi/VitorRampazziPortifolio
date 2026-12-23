import type { ReactNode } from "react";
import { Monogram } from "@/components/brand/Monogram";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/**
 * Footer drawn as the title block of a technical drawing:
 * author, field of work, references and the way back up.
 */
export function SiteFooter() {
  const references = [
    { label: "LinkedIn", href: site.contact.linkedin },
    { label: "GitHub", href: site.contact.github },
    ...(site.repository ? [{ label: "Código-fonte deste site", href: site.repository }] : []),
  ];

  return (
    <footer data-surface="blueprint" data-header-theme="blueprint" className="relative z-10 bg-ediv-canvas text-ediv-text">
      <div className="container-site @container py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-2 border-l border-t border-ediv-line @max-[16.9rem]:grid-cols-1 lg:grid-cols-[1.3fr_1.3fr_1.6fr_1fr]">
          <Cell label="autor" wide>
            <span className="flex items-center gap-3">
              <Monogram className="size-7" />
              <span className="font-[620] font-expanded tracking-[-0.02em]">{site.name}</span>
            </span>
          </Cell>
          <Cell label="atuação" wide>
            {site.role}
          </Cell>
          <Cell label="referências">
            <ul className="-my-3 flex flex-wrap gap-x-5 [&_a]:inline-block [&_a]:py-3">
              {references.map((reference) => (
                <li key={reference.href}>
                  <a
                    href={reference.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-ediv-border underline-offset-4 transition-colors hover:decoration-ediv-accent"
                  >
                    {reference.label}
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Cell>
          <Cell label="folha">
            <a
              href="#top"
              className="-my-3 inline-block py-3 underline decoration-ediv-border underline-offset-4 transition-colors hover:decoration-ediv-accent"
            >
              Voltar ao topo
            </a>
          </Cell>
        </div>
      </div>
    </footer>
  );
}

/** `wide` cells take a whole row on phones. */
function Cell({ label, wide = false, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-2.5 border-b border-r border-ediv-line p-4 text-[0.95rem] leading-snug sm:min-h-24 sm:gap-4 sm:leading-normal",
        wide && "max-sm:col-span-full",
      )}
    >
      <span className="text-spec text-ediv-muted">{label}</span>
      <div>{children}</div>
    </div>
  );
}
