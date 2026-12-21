import { Reveal } from "@/components/ui/Reveal";
import { about } from "@/content/about";
import { ScrollWords } from "./ScrollWords";

export function About() {
  return (
    <section
      id="sobre"
      aria-labelledby="sobre-title"
      className="relative z-10 rounded-t-[2rem] bg-ediv-inset shadow-[0_-28px_60px_-36px_color-mix(in_srgb,var(--ediv-text)_40%,transparent)] lg:rounded-t-[3rem]"
    >
      <div className="container-site py-24 lg:py-36">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Reveal variant="wipe">
              <h2 id="sobre-title" className="text-title">
                Sobre mim
              </h2>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <ScrollWords
              text={about.lead}
              className="text-[clamp(1.45rem,1.1rem+1.35vw,2.375rem)] font-[520] font-wide leading-[1.22] tracking-[-0.02em]"
            />
            <div className="mt-12 grid gap-6 text-ediv-muted md:grid-cols-2 md:gap-10">
              {about.paragraphs.map((paragraph, index) => (
                <Reveal key={paragraph.slice(0, 24)} delay={index * 0.08}>
                  <p>{paragraph}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <Reveal variant="line" className="mt-20 h-px bg-ediv-border lg:mt-28" />
        <dl className="grid sm:grid-cols-2 lg:grid-cols-4">
          {about.facts.map((fact, index) => (
            <Reveal
              key={fact.label}
              delay={0.05 + index * 0.06}
              className="border-b border-ediv-line py-6 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6 lg:border-b-0 lg:border-r lg:px-6 lg:py-8 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className="text-sm text-ediv-muted">{fact.label}</dt>
              <dd className="mt-3 text-[1.2rem] font-[620] font-wide leading-snug tracking-[-0.01em]">{fact.value}</dd>
              <dd className="mt-1 text-ediv-muted">{fact.detail}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
