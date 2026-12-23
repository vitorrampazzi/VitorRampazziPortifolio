import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import { preload } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import { BrowserFrame, PhoneFrame, PhonePage, displayHost } from "@/components/projects/Frames";
import { PhoneScreens } from "@/components/projects/PhoneScreens";
import { PhoneTour } from "@/components/projects/PhoneTour";
import { Contact } from "@/components/sections/Contact";
import { ButtonLink } from "@/components/ui/Button";
import { GitHubIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { getAdjacentProject, getProject, projects } from "@/content/projects";
import { site } from "@/content/site";
import type { ImageAsset } from "@/content/types";
import { cn } from "@/lib/cn";
import { pageTransition } from "@/lib/transitions";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projetos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const url = `/projetos/${project.slug}`;
  const title = `${project.name}, case de projeto`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      url,
      siteName: site.name,
      title: `${title} | ${site.name}`,
      description: project.summary,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description: project.summary,
    },
  };
}

const arrow = <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />;

const HERO_SIZES = "(min-width: 140rem) 126rem, (min-width: 90rem) 84rem, 94vw";

/** Starts the download of the main screenshot early, except on phones, where PhoneTour takes its place. */
function preloadHero({ src, width, height }: ImageAsset) {
  const { props } = getImageProps({ src, alt: "", width, height, sizes: HERO_SIZES, quality: 85 });
  preload(props.src, {
    as: "image",
    imageSrcSet: props.srcSet,
    imageSizes: HERO_SIZES,
    fetchPriority: "high",
    media: "(min-width: 48rem)",
  });
}

export default async function ProjectPage({ params }: PageProps<"/projetos/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const nextProject = getAdjacentProject(project.slug);
  const host = displayHost(project.links.demo);
  const hero = project.fullPage ?? project.cover;
  preloadHero(hero);

  // On phones the case shows the mobile version of each screen, when there is one.
  const phonePage = project.mobilePage ?? project.mobile;
  const phoneScreens = [project.mobile, ...project.gallery.map((image) => image.mobile && { ...image.mobile, caption: image.caption })].filter(
    (image) => image !== undefined,
  );

  const sheet = [
    { label: "Tipo", value: project.type },
    ...(project.status ? [{ label: "Status", value: project.status }] : []),
    ...(project.year ? [{ label: "Período", value: project.year }] : []),
    { label: "Tecnologias", value: project.stack.join(", ") },
    ...(host ? [{ label: "Endereço", value: host }] : []),
  ];

  return (
    <ViewTransition enter={pageTransition} exit={pageTransition} default="none">
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <article aria-labelledby="case-titulo">
          <header className="container-site pt-[calc(var(--header)+1.75rem)] sm:pt-32 lg:pt-40">
            <nav aria-label="Trilha de navegação">
              <ol className="-my-2.5 flex flex-wrap items-center gap-x-2 text-[0.95rem] text-ediv-muted [&_a]:inline-block [&_a]:py-2.5">
                <li>
                  <Link href="/" transitionTypes={["nav-back"]} className="underline-offset-4 hover:text-ediv-text hover:underline">
                    Início
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/#projetos" transitionTypes={["nav-back"]} className="underline-offset-4 hover:text-ediv-text hover:underline">
                    Projetos
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-ediv-text">
                  {project.name}
                </li>
              </ol>
            </nav>

            <div className="mt-9 grid gap-8 sm:mt-12 sm:gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-8">
                <h1 id="case-titulo" className="text-display">
                  {project.name}
                </h1>
                <p className="mt-6 max-w-[46ch] text-lead text-ediv-muted sm:mt-8">{project.overview}</p>
              </div>
              <div className="flex flex-wrap gap-3 max-sm:flex-col max-sm:gap-2 lg:col-span-4 lg:items-end lg:justify-end">
                {project.links.demo ? (
                  <ButtonLink href={project.links.demo} external trailingIcon={arrow}>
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
            </div>

            {/* Flex com quebra: cada célula cresce até caber a maior palavra (ex.: o endereço)
                sem passar da largura da tela. */}
            <dl className="mt-10 flex flex-wrap sm:mt-14 border-l border-t border-ediv-border">
              {sheet.map((item) => (
                <div key={item.label} className="max-w-full grow basis-32 border-b border-r border-ediv-border p-4 lg:p-5">
                  <dt className="text-sm text-ediv-muted">{item.label}</dt>
                  <dd className="mt-1.5 font-[600] font-wide leading-snug wrap-break-word">{item.value}</dd>
                </div>
              ))}
            </dl>
          </header>

          <div className={cn("case-view container-site mt-12 lg:mt-16", phonePage && "phone:hidden")}>
            <ViewTransition name={`projeto-${project.slug}`} share="morph" default="none">
              <div>
                <BrowserFrame image={hero} address={host} sizes={HERO_SIZES} scrollThrough />
              </div>
            </ViewTransition>
          </div>
          {phonePage ? (
            <div className="case-view mt-6 hidden phone:block">
              <PhoneTour project={project} image={phonePage} />
            </div>
          ) : null}

          <div className="container-site flex flex-col gap-12 py-16 sm:gap-16 sm:py-24 lg:gap-20 lg:py-32">
            <CaseSection title="Contexto">
              <p className="text-lead">{project.context}</p>
            </CaseSection>
            <CaseSection title="O problema">
              <p className="text-lead">{project.problem}</p>
            </CaseSection>
            {project.highlights.length ? (
              <CaseSection title="O que o projeto oferece">
                <ul className="flex flex-col">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-4 border-b border-ediv-line py-4 first:pt-0 last:border-b-0">
                      <span aria-hidden className="mt-[0.6em] size-2 shrink-0 border border-ediv-accent bg-ediv-accent" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </CaseSection>
            ) : null}
            <CaseSection title="Minha participação">
              <p className="text-lead">{project.role}</p>
              {project.contributions.length ? (
                <ul className="mt-6 flex flex-col gap-3">
                  {project.contributions.map((contribution) => (
                    <li key={contribution} className="flex gap-4">
                      <span aria-hidden className="mt-[0.6em] size-2 shrink-0 border border-ediv-accent" />
                      <span>{contribution}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </CaseSection>
            <CaseSection title="Tecnologias">
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((item) => (
                  <li key={item} className="rounded-full border border-ediv-border px-4 py-1.5">
                    {item}
                  </li>
                ))}
              </ul>
            </CaseSection>
          </div>

          {project.gallery.length || project.mobile ? (
            <section aria-labelledby="telas-titulo" className="overflow-x-clip border-t border-ediv-line bg-ediv-inset">
              <div className="container-site py-16 sm:py-24 lg:py-32">
                <Reveal variant="wipe">
                  <h2 id="telas-titulo" className="text-title">
                    Telas
                  </h2>
                </Reveal>
                {phoneScreens.length ? (
                  <div className="mt-8 hidden phone:block">
                    <PhoneScreens images={phoneScreens} labelledBy="telas-titulo" />
                  </div>
                ) : null}
                <div className={cn("mt-14 grid gap-12 lg:grid-cols-12 lg:gap-8", phoneScreens.length > 0 && "phone:hidden")}>
                  {project.mobile ? (
                    <figure className="lg:col-span-4">
                      <div className="lg:sticky lg:top-28">
                        <PhoneFrame className="mx-auto max-w-[18rem] lg:mx-0">
                          <PhonePage image={project.mobile} sizes="18rem" />
                        </PhoneFrame>
                        <figcaption className="mt-4 text-center text-[0.95rem] text-ediv-muted lg:text-left">
                          Versão para celular.
                        </figcaption>
                      </div>
                    </figure>
                  ) : null}
                  <div className={project.mobile ? "flex flex-col gap-12 lg:col-span-8" : "flex flex-col gap-12 lg:col-span-12"}>
                    {project.gallery.map((image) => (
                      <Reveal key={image.src} as="div">
                        <figure>
                          <BrowserFrame image={image} address={host} sizes="(min-width: 64rem) 56rem, 94vw" />
                          {image.caption ? (
                            <figcaption className="mt-4 text-[0.95rem] text-ediv-muted">{image.caption}</figcaption>
                          ) : null}
                        </figure>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          <nav aria-label="Outros projetos" className="border-t border-ediv-line">
            <div className="container-site flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between">
              <ButtonLink href="/#projetos" variant="secondary" transition="nav-back">
                Voltar para projetos
              </ButtonLink>
              {nextProject ? (
                <ButtonLink href={`/projetos/${nextProject.slug}`} transition="nav-forward">
                  Próximo: {nextProject.name}
                </ButtonLink>
              ) : null}
            </div>
          </nav>
        </article>

        <Contact />
      </main>
    </ViewTransition>
  );
}

function CaseSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-ediv-border pt-7 sm:gap-6 sm:pt-8 lg:grid-cols-12 lg:gap-8">
      <Reveal variant="wipe" className="lg:col-span-4">
        <h2 className="text-subtitle">{title}</h2>
      </Reveal>
      <Reveal delay={1} className="max-w-[60ch] lg:col-span-7 lg:col-start-6">
        {children}
      </Reveal>
    </section>
  );
}
