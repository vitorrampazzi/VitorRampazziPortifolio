import { HeroComposition } from "./HeroComposition";
import { HeroStage } from "./HeroStage";

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative">
      <HeroStage surface={<HeroComposition variant="surface" />} blueprint={<HeroComposition variant="blueprint" />} />
    </section>
  );
}
