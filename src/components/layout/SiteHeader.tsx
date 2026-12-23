"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Monogram } from "@/components/brand/Monogram";
import { sections, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { useScrollProgress } from "@/lib/use-scroll-progress";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // The entrance animation only runs on the first page load of the home.
  const [intro, setIntro] = useState(isHome);
  const [scrolled, setScrolled] = useState(false);
  const [surface, setSurface] = useState<string | null>(null);
  const [visibleSection, setVisibleSection] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useScrollProgress({ from: [0, 0], to: [1, 1] }, (progress) => {
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
  });

  // Background and color follow what is under the header.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, [pathname]);

  useEffect(() => {
    const under = new Set<HTMLElement>();
    // The top 4% of the screen is about half the height of the header.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          if (entry.isIntersecting) under.add(element);
          else under.delete(element);
        }
        setSurface([...under].at(-1)?.dataset.headerTheme ?? null);
      },
      { rootMargin: "0px 0px -96% 0px" },
    );
    for (const element of document.querySelectorAll("[data-header-theme]")) observer.observe(element);
    return () => {
      observer.disconnect();
      setSurface(null);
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
  const blueprint = surface === "blueprint" && !menuOpen;
  // On the panel of the docked stage the header needs no surface of its own.
  const onStage = surface === "stage";

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  const ctaClassName =
    "hidden h-10 items-center rounded-full px-5 text-[0.95rem] font-[580] font-wide transition-colors duration-300 sm:inline-flex bg-ediv-primary text-ediv-on-accent hover:bg-ediv-primary-hover";

  return (
    <>
      <header
        ref={headerRef}
        data-intro={intro ? "true" : undefined}
        onAnimationEnd={() => setIntro(false)}
        className={cn(
          "site-header fixed inset-x-0 top-0 z-50 border-b",
          // Solid below lg: the blur costs too much on phones and, without it, titles would show through.
          blueprint
            ? "border-ediv-line bg-ediv-graphic-surface/80 text-ediv-text max-lg:bg-ediv-graphic-surface lg:backdrop-blur-md"
            : scrolled
              ? "border-ediv-line bg-ediv-chrome text-ediv-text max-lg:bg-ediv-canvas lg:backdrop-blur-md"
              : "border-transparent text-ediv-text",
          onStage && "docked:border-transparent docked:bg-transparent",
        )}
      >
        {/* Sizes below follow the room in the bar, so enlarged text also fits. */}
        <div className="container-site @container flex h-[var(--header)] items-center justify-between gap-2 sm:gap-6">
          <HomeLink isHome={isHome} />

          <nav aria-label="Seções" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {sections.map((section) => {
                const isActive = active === section.id;
                const className = cn(
                  "relative flex h-10 items-center gap-2 rounded-full px-4 text-[0.95rem] transition-colors duration-200",
                  blueprint
                    ? isActive
                      ? "text-ediv-text"
                      : "text-ediv-muted hover:text-ediv-text"
                    : isActive
                      ? "text-ediv-text"
                      : "text-ediv-muted hover:text-ediv-text",
                );
                const content = (
                  <>
                    <span aria-hidden className="relative flex size-1.5 items-center justify-center">
                      {isActive ? (
                        <motion.span
                          layoutId="nav-marker"
                          className="absolute size-1.5 bg-ediv-accent"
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

          <div className="flex shrink-0 items-center gap-2">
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
                "inline-flex h-11 items-center gap-2.5 rounded-full border px-4 text-[0.95rem] font-[580] font-wide transition-colors active:bg-ediv-hover @max-[17.3rem]:px-3.5 lg:hidden",
                blueprint ? "border-ediv-border hover:bg-ediv-hover" : "border-ediv-border hover:border-ediv-control-border",
              )}
            >
              <span aria-hidden className="flex w-4 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-2/3 bg-current" />
              </span>
              <span className="@max-[17.3rem]:sr-only">Menu</span>
            </button>
          </div>
        </div>

        <div
          ref={progressRef}
          aria-hidden
          style={{ transform: "scaleX(0)" }}
          className={cn(
            "absolute inset-x-0 -bottom-px h-px origin-left bg-ediv-accent transition-opacity duration-300",
            scrolled ? "opacity-100" : "opacity-0",
            onStage && "docked:opacity-0",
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
      <Monogram className="size-7 shrink-0 transition-transform duration-500 ease-out-expo group-hover:rotate-[-8deg]" />
      <span className="text-[1.05rem] font-[620] font-expanded leading-[1.15] tracking-[-0.02em] @max-[19.5rem]:text-[0.92rem]">
        {site.name}
      </span>
    </>
  );
  const className = "group flex h-11 items-center gap-3 rounded-md";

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
