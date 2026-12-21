import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillFilters, skillLayers } from "@/content/skills";
import { StackExplorer } from "./StackExplorer";

export function Stack() {
  return (
    <section id="tecnologias" aria-labelledby="tecnologias-title" className="relative z-10 bg-ediv-canvas">
      <div className="container-site py-24 lg:py-36">
        <SectionHeading id="tecnologias-title" title="Tecnologias">
          Organizadas pela camada do sistema em que atuam, da interface à entrega.
        </SectionHeading>
        <StackExplorer layers={skillLayers} filters={skillFilters} />
      </div>
    </section>
  );
}
