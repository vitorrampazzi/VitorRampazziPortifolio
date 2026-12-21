import type { ReactNode } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { githubHandle, linkedinHandle, site } from "@/content/site";
import { ContactLight, CopyEmailButton } from "./ContactInteractions";

type ContactLink = {
  label: string;
  detail: string;
  href: string;
  icon: ReactNode;
  external: boolean;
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
    links.push({
      label: "E-mail",
      detail: site.contact.email,
      href: `mailto:${site.contact.email}`,
      icon: <Mail aria-hidden className="size-[1.1rem]" strokeWidth={1.75} />,
      external: false,
    });
  }

  return (
    <section
      id="contato"
      aria-labelledby="contato-title"
      data-surface="blueprint"
      data-header-theme="blueprint"
      className="bg-blueprint relative z-10 overflow-hidden text-ediv-text"
    >
      <ContactLight />
      <div className="container-site relative py-24 lg:py-40">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal variant="wipe">
              <h2 id="contato-title" className="text-display max-w-[12ch]">
                Vamos construir algo juntos?
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-8 max-w-[40ch] text-lead text-ediv-muted">
                Me chame para conversar sobre oportunidades, projetos ou tecnologia.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:self-end">
            <Reveal variant="line" className="h-px bg-ediv-line" />
            <ul>
              {links.map((link, index) => (
                <Reveal as="li" key={link.label} delay={0.08 + index * 0.06} className="relative border-b border-ediv-line">
                  <div className="flex items-center gap-4">
                    <a
                      href={link.href}
                      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex min-w-0 flex-1 items-center gap-5 py-6 after:absolute after:inset-0 after:content-['']"
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-ediv-border transition-colors duration-300 group-hover:border-ediv-control-border group-hover:bg-ediv-primary group-hover:text-ediv-on-accent">
                        {link.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[1.35rem] font-[600] font-wide leading-tight tracking-[-0.015em]">
                          {link.label}
                        </span>
                        <span className="mt-0.5 block truncate text-ediv-muted">{link.detail}</span>
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-6 shrink-0 transition-transform duration-300 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1"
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
      </div>
    </section>
  );
}
