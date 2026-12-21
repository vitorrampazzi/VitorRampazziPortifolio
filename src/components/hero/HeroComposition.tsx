import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Monogram, MonogramConstruction } from "@/components/brand/Monogram";
import { ButtonGhost, ButtonLink } from "@/components/ui/Button";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { StructureToggle, StructureToggleGhost } from "./HeroStage";

type Variant = "surface" | "blueprint";

/** Shared grid: both drawings must produce exactly the same boxes. */
const grid = "grid grid-cols-4 gap-x-5 md:grid-cols-8 lg:grid-cols-12 lg:gap-x-8";

const arrow = <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />;

export function HeroComposition({ variant }: { variant: Variant }) {
  const bp = variant === "blueprint";
  const words = site.headline.split(" ");
  const Title = bp ? "div" : "h1";

  return (
    <div
      className={cn(
        "container-site relative min-h-svh grid-rows-[auto_auto_1fr] pb-6 pt-28 lg:grid-rows-[1fr_auto] lg:pt-32",
        grid,
      )}
    >
      {bp ? <ColumnGuides /> : null}

      {/* Portrait or identity panel */}
      <figure className="relative col-span-full row-start-1 w-[5.5rem] md:w-28 lg:col-span-4 lg:col-start-9 lg:w-full lg:self-center">
        {bp ? (
          <div className="relative aspect-[4/5] w-full rounded-[1rem] outline outline-1 -outline-offset-1 outline-dashed outline-ediv-accent/85 lg:rounded-[1.75rem]">
            <svg
              className="absolute inset-0 size-full stroke-ediv-accent/40"
              viewBox="0 0 100 125"
              preserveAspectRatio="none"
              fill="none"
            >
              <line x1="0" y1="0" x2="100" y2="125" vectorEffect="non-scaling-stroke" />
              <line x1="100" y1="0" x2="0" y2="125" vectorEffect="non-scaling-stroke" />
            </svg>
            <Spec className="left-3 top-3 hidden lg:block" delay={420}>
              retrato 4:5
            </Spec>
            <Spec className="bottom-3 left-3 hidden lg:block" delay={480}>
              {site.photo ? "foto" : "espaço reservado para foto"}
            </Spec>
            <span className="absolute -right-4 inset-y-0 hidden w-px bg-ediv-accent/60 lg:block">
              <span className="absolute -left-1 top-0 h-px w-2.5 bg-ediv-accent/60" />
              <span className="absolute -left-1 bottom-0 h-px w-2.5 bg-ediv-accent/60" />
            </span>
          </div>
        ) : (
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1rem] lg:rounded-[1.75rem]">
            {site.photo ? (
              <Image
                src={site.photo.src}
                alt={site.photo.alt}
                fill
                sizes="(min-width: 64rem) 30vw, 7rem"
                className="object-cover"
                preload
              />
            ) : (
              <div className="bg-blueprint absolute inset-0 flex items-center justify-center text-ediv-text">
                <MonogramConstruction className="hidden w-[64%] lg:block" />
                <Monogram className="w-[58%] lg:hidden" />
              </div>
            )}
          </div>
        )}
      </figure>

      {/* Name, headline, introduction and calls to action */}
      <div className="relative col-span-full row-start-2 mt-8 md:col-span-7 lg:col-span-8 lg:row-start-1 lg:mt-0 lg:self-center">
        <Title id={bp ? undefined : "hero-title"} className="relative">
          <span
            className={cn(
              "relative block text-[clamp(1.35rem,1.1rem+0.9vw,1.875rem)] font-[600] font-expanded leading-tight tracking-[-0.02em]",
              bp && "bp-outline",
            )}
          >
            {site.name}
            {bp ? (
              <Spec className="-top-5 left-0" delay={160}>
                nome / Archivo 600 / largura 122%
              </Spec>
            ) : null}
          </span>{" "}
          <span className="hero-display relative mt-5 block text-display">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                {index > 0 ? " " : null}
                <span
                  className={cn("inline-block", bp && "bp-outline bp-word bp-enter")}
                  style={bp ? ({ "--d": 180 + index * 70 } as CSSProperties) : undefined}
                >
                  {word}
                </span>
              </span>
            ))}
            {bp ? (
              <Spec className="-top-5 left-0 hidden md:block" delay={240}>
                título / Archivo 560 / largura 118% / clamp(2.1rem, 0.85rem + 5.4vw, 6.5rem)
              </Spec>
            ) : null}
          </span>
        </Title>

        <p className={cn("relative mt-8 max-w-[40ch] text-lead", bp ? "text-transparent" : "text-ediv-muted")}>
          {bp ? <span className="bp-lines">{site.intro}</span> : site.intro}
          {bp ? (
            <Spec className="-bottom-5 left-0" delay={300}>
              parágrafo / até 40 caracteres por linha
            </Spec>
          ) : null}
        </p>

        <div className="relative mt-10 flex flex-wrap items-center gap-3">
          {bp ? (
            <>
              <ButtonGhost>Conheça meus projetos</ButtonGhost>
              <ButtonGhost variant="secondary" icon={<LinkedInIcon className="size-4" />} trailingIcon={arrow}>
                LinkedIn
              </ButtonGhost>
              <ButtonGhost variant="secondary" icon={<GitHubIcon className="size-4" />} trailingIcon={arrow}>
                GitHub
              </ButtonGhost>
              <ButtonGhost variant="text">Contato</ButtonGhost>
              <Spec className="-bottom-5 left-0" delay={360}>
                botões / altura 48 / raio 24
              </Spec>
            </>
          ) : (
            <>
              <ButtonLink href="#projetos">Conheça meus projetos</ButtonLink>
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
              <ButtonLink href="#contato" variant="text">
                Contato
              </ButtonLink>
            </>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className={cn(
          "relative col-span-full row-start-3 mt-12 flex items-center justify-between gap-6 self-end border-t pt-5 lg:row-start-2",
          bp ? "border-dashed border-ediv-border" : "border-ediv-line",
        )}
      >
        {bp ? <StructureToggleGhost /> : <StructureToggle />}
        {bp ? (
          <span className="text-spec hidden text-ediv-muted [@media(hover:hover)]:block">
            grade de 12 colunas / margens fluidas
          </span>
        ) : (
          <span className="hidden text-sm text-ediv-muted [@media(hover:hover)]:block">
            Passe o cursor para inspecionar a estrutura
          </span>
        )}
      </div>
    </div>
  );
}

function Spec({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <span className={cn("bp-spec bp-enter text-spec", className)} style={{ "--d": delay } as CSSProperties}>
      {children}
    </span>
  );
}

function ColumnGuides() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[var(--gutter)] right-[var(--gutter)]">
      <div className={cn("h-full", grid)}>
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className={cn(
              "bp-col h-full origin-top border-x border-dashed border-ediv-accent/[0.16] bg-ediv-subtle",
              index >= 4 && "hidden md:block",
              index >= 8 && "md:hidden lg:block",
            )}
            style={{ "--d": 80 + index * 45 } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
