import { Reveal } from "@/components/ui/Reveal";
import { about } from "@/content/about";
import { ScrollWords } from "./ScrollWords";

/** The text keeps to the left half beside the pinned portrait, or slides under it when docked. */
export function About() {
  return (
    <section
      id="sobre"
      data-growth="about"
      aria-labelledby="sobre-title"
      className="growth-section growth-section-compact relative z-10 rounded-t-[2rem] bg-ediv-inset shadow-[0_-28px_60px_-36px_color-mix(in_srgb,var(--ediv-text)_40%,transparent)] docked:shadow-[0_-20px_40px_-34px_color-mix(in_srgb,var(--ediv-text)_30%,transparent)] sideways:shadow-[0_-20px_40px_-34px_color-mix(in_srgb,var(--ediv-text)_30%,transparent)] lg:rounded-t-[3rem]"
    >
      <div className="container-site py-16 sm:py-24 side:grid side:grid-cols-12 side:gap-x-8 lg:py-40">
        <div className="side:col-span-6">
          <Reveal variant="wipe">
            <h2 id="sobre-title" className="text-title">
              Sobre mim
            </h2>
          </Reveal>

          <ScrollWords
            text={about.lead}
            className="mt-7 text-[clamp(1.45rem,1.15rem+1.1vw,2.05rem)] font-[520] font-wide leading-[1.24] tracking-[-0.02em] sm:mt-10 lg:mt-14"
          />

          <div className="mt-9 grid gap-5 text-ediv-muted sm:mt-12 md:grid-cols-2 md:gap-8 sideways:grid-cols-1 sideways:gap-5">
            {about.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph.slice(0, 24)} delay={index}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>

          <Reveal variant="line" className="mt-11 h-px bg-ediv-border sm:mt-16 lg:mt-24" />
          <dl className="grid sm:grid-cols-2 sideways:grid-cols-1">
            {about.facts.map((fact, index) => (
              <div
                key={fact.label}
                data-growth="fact"
                className="border-b border-ediv-line py-5 last:border-b-0 sm:py-6 sm:last:border-b sm:odd:border-r sm:odd:pr-6 sm:even:pl-6 sideways:last:border-b-0 sideways:odd:border-r-0 sideways:odd:pr-0 sideways:even:pl-0 lg:py-8"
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
