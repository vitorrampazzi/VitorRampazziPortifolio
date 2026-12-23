import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Portrait } from "@/components/growth/Portrait";
import { RingArt } from "@/components/growth/RingArt";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { site } from "@/content/site";

const arrow = <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />;

/** On wide screens the portrait lives in GrowthScene, pinned beside this text. */
export function Hero() {
  const words = site.headline.split(" ");

  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="container-site grid min-h-svh content-center gap-y-7 pb-8 pt-24 lg:grid-cols-12 lg:gap-x-8 lg:pb-8 lg:pt-24 short:pb-6 short:pt-[5.5rem]">
        <div className="hero-ring stage mx-auto w-[min(66vw,37svh,22rem)] lg:hidden">
          <RingArt filled={0.32} />
          <Portrait />
        </div>

        <div className="lg:col-span-6">
          <h1 id="hero-title">
            <span className="block text-[clamp(1.35rem,1.1rem+0.9vw,1.875rem)] font-[600] font-expanded leading-tight tracking-[-0.02em] short:text-[1.35rem]">
              {site.name}
            </span>{" "}
            <span className="mt-4 block text-hero lg:mt-5 short:mt-3.5 short:text-[3.1rem]">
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

          <p className="mt-6 max-w-[42ch] text-lead text-ediv-muted lg:mt-7 short:mt-5 short:text-[1.15rem]">{site.intro}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3 short:mt-6">
            <ButtonLink href="#projetos">Conheça meus projetos</ButtonLink>
            <ButtonLink href="#contato" variant="text">
              Contato
            </ButtonLink>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <ButtonLink
              href={site.contact.linkedin}
              external
              variant="secondary"
              icon={<LinkedInIcon className="size-4" />}
              trailingIcon={arrow}
            >
              LinkedIn
            </ButtonLink>
            <ButtonLink
              href={site.contact.github}
              external
              variant="secondary"
              icon={<GitHubIcon className="size-4" />}
              trailingIcon={arrow}
            >
              GitHub
            </ButtonLink>
          </div>

          <a href="#sobre" className="scroll-cue mt-10 inline-flex items-center gap-4 text-[0.95rem] text-ediv-muted transition-colors hover:text-ediv-text lg:mt-8 short:hidden">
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
