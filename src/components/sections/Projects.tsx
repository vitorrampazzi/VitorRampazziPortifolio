import { ArrowUpRight } from "lucide-react";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export function Projects() {
  return (
    <section id="projetos" aria-labelledby="projetos-title" className="relative z-10 overflow-x-clip border-t border-ediv-line bg-ediv-inset">
      <div className="container-site py-16 sm:py-24 lg:py-36">
        <SectionHeading id="projetos-title" title="Projetos">
          Produtos reais, apresentados com contexto, problema e a minha participação em cada um.
        </SectionHeading>

        <div className="mt-10 flex flex-col gap-16 sm:mt-16 sm:gap-24 lg:mt-24 lg:gap-32">
          {projects.map((project) => (
            <ProjectShowcase key={project.slug} project={project} />
          ))}
          <NextProjectSlot />
        </div>
      </div>
    </section>
  );
}

/** Honest placeholder for what comes next: a blueprint, not a fake project. */
function NextProjectSlot() {
  return (
    <Reveal>
      <div
        data-surface="blueprint"
        className="bg-blueprint relative overflow-hidden rounded-[1.25rem] px-6 py-10 text-ediv-text sm:px-10 lg:px-14 lg:py-14"
      >
        <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[0.9rem] border border-dashed border-ediv-line" />
        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <h3 className="text-[clamp(1.75rem,1.3rem+1.8vw,2.75rem)] font-[560] font-wide leading-[1.05] tracking-[-0.025em]">
              Novos projetos entram aqui.
            </h3>
            <p className="mt-4 max-w-[46ch] text-ediv-muted">
              Enquanto isso, você pode acompanhar o que estou publicando no GitHub.
            </p>
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <ButtonLink
              href={site.contact.github}
              external
              variant="inverse"
              icon={<GitHubIcon className="size-4" />}
              trailingIcon={<ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />}
            >
              Ver no GitHub
            </ButtonLink>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
