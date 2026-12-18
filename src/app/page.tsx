import { ViewTransition } from "react";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Journey } from "@/components/sections/Journey";
import { Projects } from "@/components/sections/Projects";
import { Stack } from "@/components/sections/Stack";
import { pageTransition } from "@/lib/transitions";

export default function HomePage() {
  return (
    <ViewTransition enter={pageTransition} exit={pageTransition} default="none">
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Stack />
        <Projects />
        <Journey />
        <Contact />
      </main>
    </ViewTransition>
  );
}
