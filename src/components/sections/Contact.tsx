import type { ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { githubHandle, linkedinHandle, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { CopyEmailButton } from "./CopyEmailButton";
import { LeafMonogram } from "./LeafMonogram";

type ContactLink = {
  label: string;
  detail: ReactNode;
  href: string;
  icon: ReactNode;
  external: boolean;
  /** Lets a long detail break into two lines instead of being cut. */
  wrapDetail?: boolean;
};

export function Contact() {
  const links: ContactLink[] = [
    {
      label: "LinkedIn",
      detail: linkedinHandle(site.contact.linkedin),
      href: site.contact.linkedin,
      icon: <LinkedInIcon className="size-[1.1rem]" />,
      external: true,
    },
    {
      label: "GitHub",
      detail: githubHandle(site.contact.github),
      href: site.contact.github,
      icon: <GitHubIcon className="size-[1.1rem]" />,
      external: true,
    },
  ];

  if (site.contact.email) {
    const [user, domain] = site.contact.email.split("@");
    links.push({
      label: "E-mail",
      detail: (
        <>
          {user}@<wbr />
          {domain}
        </>
      ),
      href: `mailto:${site.contact.email}`,
      icon: <Mail aria-hidden className="size-[1.1rem]" strokeWidth={1.75} />,
      external: false,
      wrapDetail: true,
    });
  }

  return (
    <section
      id="contato"
      aria-labelledby="contato-title"
      data-surface="blueprint"
      data-header-theme="blueprint"
      className="bg-blueprint relative z-10 overflow-clip text-ediv-text"
    >
      {/* Sem `relative` aqui: o canvas das folhas ocupa a seção inteira. */}
      <div className="container-site grid grid-cols-1 gap-9 py-14 sm:gap-12 sm:py-24 side:grid-cols-12 side:items-center side:gap-x-8 side:py-14 lg:min-h-svh lg:py-32">
        <div className="side:order-2 side:col-span-6 side:col-start-7 sideways:self-start">
          <LeafMonogram className="stage mx-auto w-[min(76vw,24rem)] side:w-[min(100%,100svh-6rem)] lg:w-[min(100%,36rem,100svh-10rem)]" />
        </div>

        <div className="relative z-[1] side:order-1 side:col-span-6">
          <Reveal variant="wipe">
            <h2 id="contato-title" className="text-display max-w-[12ch]">
              Vamos construir algo juntos?
            </h2>
          </Reveal>
          <Reveal delay={1}>
            <p className="mt-5 max-w-[40ch] sm:mt-7 text-lead text-ediv-muted">
              Me chame para conversar sobre oportunidades, projetos ou tecnologia.
            </p>
          </Reveal>

          <Reveal variant="line" className="mt-8 h-px bg-ediv-border sm:mt-10 lg:mt-12" />
          <ul className="@container">
            {links.map((link) => (
              <Reveal as="li" key={link.label} className="relative border-b border-ediv-border">
                <div className="flex items-center gap-2 sm:gap-4">
                  <a
                    href={link.href}
                    {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex min-w-0 flex-1 items-center gap-3 py-5 after:absolute after:inset-0 after:content-[''] sm:gap-5 sideways:gap-3"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-ediv-border bg-ediv-graphic-surface transition-colors duration-300 group-hover:border-ediv-control-border group-hover:bg-ediv-primary group-hover:text-ediv-on-accent @max-[14rem]:hidden sm:size-12">
                      {link.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[1.35rem] font-[600] font-wide leading-tight tracking-[-0.015em] whitespace-nowrap">
                        {link.label}
                      </span>
                      <span className={cn("mt-0.5 block text-ediv-muted", !link.wrapDetail && "truncate")}>{link.detail}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className={cn(
                        "size-6 shrink-0 transition-transform duration-300 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1",
                        link.wrapDetail && "sideways:max-[44rem]:hidden @max-[16.4rem]:hidden",
                      )}
                      strokeWidth={1.5}
                    />
                    {link.external ? <span className="sr-only"> (abre em nova aba)</span> : null}
                  </a>
                  {link.label === "E-mail" ? <CopyEmailButton email={site.contact.email} /> : null}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
