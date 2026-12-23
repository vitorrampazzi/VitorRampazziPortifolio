import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Project } from "@/content/types";
import { BrowserFrame, PhoneFrame, PhonePage, displayHost } from "./Frames";
import { PhoneTour } from "./PhoneTour";
import { ProjectMedia } from "./ProjectMedia";

const arrow = <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />;

/**
 * Beside each other, the screen stays while the text is read and its page moves
 * along. In one column the project introduces itself first, then its screens.
 */
export function ProjectShowcase({ project }: { project: Project }) {
  const titleId = `${project.slug}-titulo`;
  // Phones show the mobile version of the project, when there is one.
  const phonePage = project.mobilePage ?? project.mobile;

  return (
    <article aria-labelledby={titleId} className="grid side:grid-cols-12 side:grid-rows-[auto_1fr] side:gap-x-8">
      <Reveal className="side:col-span-5 side:col-start-8 side:row-start-1 lg:pl-6 lg:pt-6">
        <ul className="flex flex-wrap items-center gap-2 text-sm">
          <li className="rounded-full border border-ediv-border px-3 py-1">{project.type}</li>
          {project.status ? (
            <li className="inline-flex items-center gap-2 rounded-full bg-ediv-canvas px-3 py-1">
              <span aria-hidden className="size-1.5 rounded-full bg-ediv-accent" />
              {project.status}
            </li>
          ) : null}
          {project.year ? <li className="px-1 text-ediv-muted">{project.year}</li> : null}
        </ul>
        <h3
          id={titleId}
          className="mt-4 text-[clamp(2rem,1.45rem+2.1vw,3.25rem)] font-[560] font-wide leading-[1.02] tracking-[-0.03em] sm:mt-6"
        >
          {project.name}
        </h3>
        <p className="mt-4 text-lead text-ediv-muted sm:mt-5">{project.summary}</p>
      </Reveal>

      <div className="case-view phone:mt-4 max-lg:mt-12 side:col-span-7 side:row-span-2 side:row-start-1 side:mt-0">
        <div className="side:sticky side:top-[calc(var(--header)+1rem)] lg:top-28">
          <ProjectMedia
            project={project}
            className={phonePage && "phone:hidden"}
            browser={
              <BrowserFrame
                image={project.fullPage ?? project.cover}
                address={displayHost(project.links.demo)}
                sizes="(min-width: 140rem) 75rem, (min-width: 90rem) 50rem, (min-width: 64rem) 55vw, 90vw"
                scrollThrough
              />
            }
            phone={
              project.mobile ? (
                <PhoneFrame>
                  <PhonePage image={project.mobile} sizes="(min-width: 64rem) 14vw, 26vw" />
                </PhoneFrame>
              ) : undefined
            }
          />
          {phonePage ? (
            <div className="hidden phone:block">
              <PhoneTour project={project} image={phonePage} linked />
            </div>
          ) : null}
        </div>
      </div>

      <div className="side:col-span-5 side:col-start-8 side:row-start-2 lg:pb-16 lg:pl-6">
        <dl className="mt-10 divide-y divide-ediv-line border-y border-ediv-line phone:mt-6 lg:mt-16">
          <CaseRow label="Contexto">{project.context}</CaseRow>
          <CaseRow label="Problema">{project.problem}</CaseRow>
          <CaseRow label="Minha participação">{project.role}</CaseRow>
        </dl>

        <Reveal>
          <ul aria-label="Tecnologias" className="mt-8 flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <li key={item} className="rounded-full bg-ediv-canvas px-3 py-1 text-sm">
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3 max-sm:flex-col max-sm:gap-2 sm:mt-10">
            <ButtonLink href={`/projetos/${project.slug}`} transition="nav-forward">
              Ver case completo
            </ButtonLink>
            {project.links.demo ? (
              <ButtonLink href={project.links.demo} external variant="secondary" trailingIcon={arrow}>
                Visitar o site
              </ButtonLink>
            ) : null}
            {project.links.repository ? (
              <ButtonLink
                href={project.links.repository}
                external
                variant="secondary"
                icon={<GitHubIcon className="size-4" />}
                trailingIcon={arrow}
              >
                Código
              </ButtonLink>
            ) : null}
          </div>
        </Reveal>
      </div>
    </article>
  );
}

function CaseRow({ label, children }: { label: string; children: string }) {
  return (
    <div className="py-5 lg:py-10">
      <Reveal className="grid gap-1.5 sm:grid-cols-[9.5rem_1fr] sm:gap-4 sideways:grid-cols-1 sideways:gap-1.5 lg:grid-cols-1 lg:gap-2">
        <dt className="text-[0.95rem] font-[620] font-wide lg:text-[1.15rem]">{label}</dt>
        <dd className="text-[0.98rem] text-ediv-muted lg:text-[1.05rem]">{children}</dd>
      </Reveal>
    </div>
  );
}
