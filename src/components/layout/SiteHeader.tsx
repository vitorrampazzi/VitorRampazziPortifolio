"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Monogram } from "@/components/brand/Monogram";
import { sections, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { MobileMenu } from "./MobileMenu";

/** Event dispatched by sections that change their surface without scrolling. */
export const SURFACE_EVENT = "vr:surface";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // The entrance animation only runs on the first page load of the home.
  const [intro, setIntro] = useState(isHome);
  const [scrolled, setScrolled] = useState(false);
  const [onBlueprint, setOnBlueprint] = useState(false);
  const [visibleSection, setVisibleSection] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 36, restDelta: 0.001 });

  // Background and color follow what is under the header.
  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      const probe = (headerRef.current?.offsetHeight ?? 72) / 2;
      let blueprint = false;
      document.querySelectorAll<HTMLElement>("[data-header-theme='blueprint']").forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom >= probe) blueprint = true;
      });
      setOnBlueprint(blueprint);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener(SURFACE_EVENT, schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener(SURFACE_EVENT, schedule);
    };
  }, [pathname]);

  // Current section on the home page.
  useEffect(() => {
    if (!isHome) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const current = [...sections].reverse().find((section) => visible.has(section.id));
        setVisibleSection(current?.id ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const section of sections) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [isHome]);

  const active = isHome ? visibleSection : pathname.startsWith("/projetos/") ? "projetos" : null;
  const blueprint = onBlueprint && !menuOpen;

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  const ctaClassName = cn(
    "hidden h-10 items-center rounded-full px-5 text-[0.95rem] font-[580] font-wide transition-colors duration-300 sm:inline-flex",
    blueprint ? "bg-white text-cobalt hover:bg-frost" : "bg-graphite text-paper hover:bg-cobalt",
  );

  return (
    <>
      <header
        ref={headerRef}
        data-intro={intro ? "true" : undefined}
        onAnimationEnd={() => setIntro(false)}
        className={cn(
          "site-header fixed inset-x-0 top-0 z-50 border-b",
          blueprint
            ? "border-white/15 bg-cobalt/80 text-white backdrop-blur-md"
            : scrolled
              ? "border-rule bg-paper/80 text-graphite backdrop-blur-md"
              : "border-transparent text-graphite",
        )}
      >
        <div className="container-site flex h-[4.5rem] items-center justify-between gap-6">
          <HomeLink isHome={isHome} />

          <nav aria-label="Seções" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {sections.map((section) => {
                const isActive = active === section.id;
                const className = cn(
                  "relative flex h-10 items-center gap-2 rounded-full px-4 text-[0.95rem] transition-colors duration-200",
                  blueprint
                    ? isActive
                      ? "text-white"
                      : "text-white/75 hover:text-white"
                    : isActive
                      ? "text-graphite"
                      : "text-steel hover:text-graphite",
                );
                const content = (
                  <>
                    <span aria-hidden className="relative flex size-1.5 items-center justify-center">
                      {isActive ? (
                        <motion.span
                          layoutId="nav-marker"
                          className={cn("absolute size-1.5", blueprint ? "bg-white" : "bg-cobalt")}
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        />
                      ) : null}
                    </span>
                    {section.label}
                  </>
                );
                return (
                  <li key={section.id}>
                    {isHome ? (
                      <a href={`#${section.id}`} className={className} aria-current={isActive ? "location" : undefined}>
                        {content}
                      </a>
                    ) : (
                      <Link
                        href={`/#${section.id}`}
                        className={className}
                        transitionTypes={["nav-back"]}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {isHome ? (
              <a href="#contato" className={ctaClassName}>
                Fale comigo
              </a>
            ) : (
              <Link href="/#contato" className={ctaClassName} transitionTypes={["nav-back"]}>
                Fale comigo
              </Link>
            )}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="menu-principal"
              className={cn(
                "inline-flex h-10 items-center gap-2.5 rounded-full border px-4 text-[0.95rem] font-[580] font-wide transition-colors lg:hidden",
                blueprint ? "border-white/40 hover:bg-white/10" : "border-rule-strong hover:border-graphite",
              )}
            >
              <span aria-hidden className="flex w-4 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-2/3 bg-current" />
              </span>
              Menu
            </button>
          </div>
        </div>

        <motion.div
          aria-hidden
          style={{ scaleX: progress, originX: 0 }}
          className={cn(
            "absolute inset-x-0 -bottom-px h-px transition-opacity duration-300",
            blueprint ? "bg-white" : "bg-cobalt",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} isHome={isHome} active={active} />
    </>
  );
}

function HomeLink({ isHome }: { isHome: boolean }) {
  const content = (
    <>
      <Monogram className="size-7 transition-transform duration-500 ease-out-expo group-hover:rotate-[-8deg]" />
      <span className="text-[1.05rem] font-[620] font-expanded tracking-[-0.02em]">{site.name}</span>
    </>
  );
  const className = "group flex items-center gap-3 rounded-md";

  if (isHome) {
    return (
      <a href="#top" className={className} aria-label={`${site.name}, voltar ao início`}>
        {content}
      </a>
    );
  }
  return (
    <Link href="/" className={className} transitionTypes={["nav-back"]} aria-label={`${site.name}, página inicial`}>
      {content}
    </Link>
  );
}
