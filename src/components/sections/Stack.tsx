import { Reveal } from "@/components/ui/Reveal";
import { skillFilters, skillLayers } from "@/content/skills";
import { StackSteps } from "./StackSteps";

/** One step per layer of skills. The tree of GrowthScene grows a limb as each step is read. */
export function Stack() {
  return (
    <section id="tecnologias" aria-labelledby="tecnologias-title" className="growth-section relative z-10 bg-ediv-canvas">
      <div className="container-site pb-14 pt-16 sm:pt-24 side:grid side:grid-cols-12 side:gap-x-8 lg:pb-0 lg:pt-40">
        <div className="side:col-span-6">
          <Reveal variant="wipe">
            <h2 id="tecnologias-title" className="text-title">
              Tecnologias
            </h2>
          </Reveal>
          <Reveal delay={1}>
            <p className="mt-4 max-w-[40ch] sm:mt-6 text-lead text-ediv-muted">
              Organizadas pela camada do sistema em que atuam, da interface à entrega. Cada galho da árvore é uma camada.
            </p>
          </Reveal>

          <div className="mt-12 lg:mt-20">
            <StackSteps layers={skillLayers} filters={skillFilters} />
          </div>
        </div>
      </div>
    </section>
  );
}
