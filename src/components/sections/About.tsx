import { Reveal } from "@/components/ui/Reveal";
import { about } from "@/content/about";
import { ScrollWords } from "./ScrollWords";

/** On wide screens the text keeps to the left half; the pinned portrait stays on the right. */
export function About() {
  return (
    <section
      id="sobre"
      data-growth="about"
      aria-labelledby="sobre-title"
      className="relative z-10 rounded-t-[2rem] bg-ediv-inset shadow-[0_-28px_60px_-36px_color-mix(in_srgb,var(--ediv-text)_40%,transparent)] lg:rounded-t-[3rem]"
    >
      <div className="container-site py-24 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:py-40">
        <div className="lg:col-span-6">
          <Reveal variant="wipe">
            <h2 id="sobre-title" className="text-title">
              Sobre mim
            </h2>
          </Reveal>

          <ScrollWords
            text={about.lead}
            className="mt-10 text-[clamp(1.45rem,1.15rem+1.1vw,2.05rem)] font-[520] font-wide leading-[1.24] tracking-[-0.02em] lg:mt-14"
          />

          <div className="mt-12 grid gap-6 text-ediv-muted md:grid-cols-2 md:gap-8">
            {about.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph.slice(0, 24)} delay={index}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>

          <Reveal variant="line" className="mt-16 h-px bg-ediv-border lg:mt-24" />
          <dl className="grid sm:grid-cols-2">
            {about.facts.map((fact, index) => (
              <div
                key={fact.label}
                data-growth="fact"
                className="border-b border-ediv-line py-6 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6 lg:py-8"
              >
                <Reveal delay={index % 2}>
                  <dt className="text-sm text-ediv-muted">{fact.label}</dt>
                  <dd className="mt-3 text-[1.2rem] font-[620] font-wide leading-snug tracking-[-0.01em]">{fact.value}</dd>
                  <dd className="mt-1 text-ediv-muted">{fact.detail}</dd>
                </Reveal>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
