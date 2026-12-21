import type { ReactNode } from "react";
import { Monogram } from "@/components/brand/Monogram";
import { site } from "@/content/site";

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
      <div className="container-site py-10 lg:py-12">
        <div className="grid border-l border-t border-ediv-line sm:grid-cols-2 lg:grid-cols-[1.3fr_1.3fr_1.6fr_1fr]">
          <Cell label="autor">
            <span className="flex items-center gap-3">
              <Monogram className="size-7" />
              <span className="font-[620] font-expanded tracking-[-0.02em]">{site.name}</span>
            </span>
          </Cell>
          <Cell label="atuação">{site.role}</Cell>
          <Cell label="referências">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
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
              className="underline decoration-ediv-border underline-offset-4 transition-colors hover:decoration-ediv-accent"
            >
              Voltar ao topo
            </a>
          </Cell>
        </div>
      </div>
    </footer>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-24 flex-col justify-between gap-4 border-b border-r border-ediv-line p-4 text-[0.95rem]">
      <span className="text-spec text-ediv-muted">{label}</span>
      <div>{children}</div>
    </div>
  );
}
