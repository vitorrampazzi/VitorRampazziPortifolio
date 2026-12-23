import type { CSSProperties } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { site } from "@/content/site";

const arrow = <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />;

/** Three equal buttons in one row on phones, below the main one; only the names on small phones held sideways. */
const third =
  "compact:min-h-11 compact:gap-1.5 compact:border compact:border-ediv-border compact:px-1 compact:text-[0.84rem] compact:no-underline compact:active:bg-ediv-hover compact:[&_[data-trailing]]:hidden sideways:max-[44rem]:[&_[data-icon]]:hidden! compact:@max-[17.3rem]:[&_[data-icon]]:hidden!";

/** The portrait lives in GrowthScene: beside this text, or docked above it. */
export function Hero() {
  const words = site.headline.split(" ");

  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="container-site flex min-h-svh flex-col pb-5 docked:pt-[calc(var(--stage-top)+var(--stage)*var(--stage-hero)+1rem)] stubby:pt-[calc(var(--stage-top)+var(--stage)*var(--stage-hero)+0.625rem)] side:grid side:grid-cols-12 side:content-center side:gap-x-8 side:pb-8 side:pt-24 sideways:pb-3 sideways:pt-[calc(var(--header)+0.5rem)] short:pb-6 short:pt-[5.5rem]">
        <div className="flex grow flex-col side:col-span-6 side:block">
          <h1 id="hero-title">
            <span className="block text-[clamp(1.2rem,1.02rem+0.9vw,1.875rem)] font-[600] font-expanded leading-tight tracking-[-0.02em] sideways:sr-only short:text-[1.35rem]">
              {site.name}
            </span>{" "}
            <span className="mt-2.5 block text-hero sm:mt-4 stubby:mt-2 sideways:mt-0 lg:mt-5 short:mt-3.5 short:text-[3.1rem]">
              {words.map((word, index) => (
                <span key={`${word}-${index}`}>
                  {index > 0 ? " " : null}
                  <span className="hero-word" style={{ "--d": index } as CSSProperties}>
                    {word}
                  </span>
                </span>
              ))}
            </span>
          </h1>

          <p className="mt-3.5 max-w-[42ch] text-[1.0625rem] leading-[1.42] text-ediv-muted sm:mt-6 sm:text-lead stubby:mt-2.5 stubby:text-[0.98rem] stubby:leading-[1.38] sideways:mt-3 sideways:text-[0.98rem] sideways:leading-[1.4] lg:mt-7 short:mt-5 short:text-[1.15rem]">
            {site.intro}
          </p>

          <div className="@container mt-5 sm:mt-8 stubby:mt-3.5 sideways:mt-4 short:mt-6">
            <div className="compact:grid compact:grid-cols-3 compact:gap-2 compact:@max-[12.8rem]:grid-cols-1">
              <div className="flex flex-wrap items-center gap-3 compact:contents">
                <ButtonLink href="#projetos" className="compact:col-span-full stubby:min-h-11 sideways:min-h-11">
                  Conheça meus projetos
                </ButtonLink>
                <ButtonLink
                  href="#contato"
                  variant="text"
                  className={`${third} [&_[data-icon]]:hidden compact:order-last compact:[&_[data-icon]]:flex`}
                  icon={<Mail aria-hidden className="size-4" strokeWidth={1.75} />}
                >
                  Contato
                </ButtonLink>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 compact:contents">
                <ButtonLink
                  href={site.contact.linkedin}
                  external
                  variant="secondary"
                  className={third}
                  icon={<LinkedInIcon className="size-4" />}
                  trailingIcon={arrow}
                >
                  LinkedIn
                </ButtonLink>
                <ButtonLink
                  href={site.contact.github}
                  external
                  variant="secondary"
                  className={third}
                  icon={<GitHubIcon className="size-4" />}
                  trailingIcon={arrow}
                >
                  GitHub
                </ButtonLink>
              </div>
            </div>
          </div>

          <a
            href="#sobre"
            className="hero-cue mt-auto inline-flex items-center gap-4 self-start pt-6 text-[0.95rem] text-ediv-muted transition-colors hover:text-ediv-text max-sm:[@media(max-height:49.9rem)]:hidden lg:mt-8 lg:pt-0 sideways:hidden short:hidden"
          >
            <span aria-hidden="true" className="scroll-cue-track">
              <span className="scroll-cue-seed" />
            </span>
            Role para ver a árvore crescer
          </a>
        </div>
      </div>
    </section>
  );
}
