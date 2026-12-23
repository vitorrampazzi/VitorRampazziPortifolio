import { RingArt } from "@/components/growth/RingArt";
import { TreeCanvas } from "@/components/growth/TreeCanvas";
import { Reveal } from "@/components/ui/Reveal";
import { skillFilters, skillLayers } from "@/content/skills";
import { StackSteps } from "./StackSteps";

/**
 * One step per layer of skills. The tree grows a limb as each step is read:
 * beside the text on wide screens (GrowthScene), pinned above it on narrow ones.
 */
export function Stack() {
  return (
    <section id="tecnologias" aria-labelledby="tecnologias-title" className="relative z-10 bg-ediv-canvas">
      <div className="container-site pb-16 pt-24 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:pb-0 lg:pt-40">
        <div className="lg:col-span-6">
          <Reveal variant="wipe">
            <h2 id="tecnologias-title" className="text-title">
              Tecnologias
            </h2>
          </Reveal>
          <Reveal delay={1}>
            <p className="mt-6 max-w-[40ch] text-lead text-ediv-muted">
              Organizadas pela camada do sistema em que atuam, da interface à entrega. Cada galho da árvore é uma camada.
            </p>
          </Reveal>

          <div className="relative mt-10 lg:mt-20">
            <div className="stack-tree sticky top-[4.5rem] z-[2] -mx-[var(--gutter)] flex justify-center bg-ediv-canvas pb-2 pt-5 lg:hidden">
              <div data-stage="inline" className="stage w-[min(74vw,36svh)]">
                <RingArt ground />
                <TreeCanvas />
              </div>
            </div>
            <StackSteps layers={skillLayers} filters={skillFilters} />
          </div>
        </div>
      </div>
    </section>
  );
}
