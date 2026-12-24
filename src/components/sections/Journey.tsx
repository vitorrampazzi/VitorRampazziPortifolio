import Link from "next/link";
import { LeafMark } from "@/components/ui/LeafMark";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { journey } from "@/content/journey";
import type { JourneyItem } from "@/content/types";
import { TimelineRail } from "./TimelineRail";

export function Journey() {
  return (
    <section id="trajetoria" aria-labelledby="trajetoria-title" className="relative z-10 overflow-x-clip border-t border-ediv-line bg-ediv-canvas">
      <div className="container-site py-16 sm:py-24 lg:py-36">
        <SectionHeading id="trajetoria-title" title="Trajetória">
          Formação, experiência profissional e projetos.
        </SectionHeading>
        <TimelineRail className="mt-11 sm:mt-16 lg:mt-24">
          {journey.map((item) => (
            <TimelineEntry key={item.id} item={item} />
          ))}
        </TimelineRail>
      </div>
    </section>
  );
}

function TimelineEntry({ item }: { item: JourneyItem }) {
  const when = [item.period, item.status].filter(Boolean).join(", ");

  return (
    <li className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0 sm:pb-16 lg:grid-cols-[14rem_1.25rem_minmax(0,1fr)] lg:gap-x-10 lg:pb-20">
      <Reveal className="hidden pt-0.5 text-right lg:block">
        <p className="font-[620] font-wide">{item.track}</p>
        {when ? <p className="mt-1 text-[0.95rem] text-ediv-muted">{when}</p> : null}
      </Reveal>

      <div className="flex justify-center pt-2">
        <span data-node="" aria-hidden="true" className="timeline-node">
          <LeafMark filled className="timeline-leaf" />
          <LeafMark filled className="timeline-leaf timeline-leaf-left" />
        </span>
      </div>

      <Reveal variant="side">
        <p className="text-[0.95rem] font-[620] font-wide lg:hidden">
          {item.track}
          {when ? <span className="font-normal text-ediv-muted">, {when}</span> : null}
        </p>
        <h3 className="mt-2 text-subtitle lg:mt-0">{item.title}</h3>
        {item.organization ? <p className="mt-1.5 text-ediv-muted">{item.organization}</p> : null}
        <p className="mt-4 max-w-[62ch]">{item.description}</p>
        {item.tags?.length ? (
          <ul aria-label="Tecnologias" className="mt-5 flex flex-wrap gap-2">
            {item.tags.map((tag, index) => (
              <Reveal as="li" key={tag} delay={index * 0.5} className="rounded-full border border-ediv-border px-3 py-1 text-sm">
                {tag}
              </Reveal>
            ))}
          </ul>
        ) : null}
        {item.link ? (
          <Link
            href={item.link.href}
            transitionTypes={["nav-forward"]}
            className="mt-3 inline-flex py-3 font-[580] font-wide underline decoration-ediv-border underline-offset-[6px] transition-colors hover:decoration-ediv-accent"
          >
            {item.link.label}
          </Link>
        ) : null}
      </Reveal>
    </li>
  );
}
