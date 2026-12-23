"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { Monogram } from "@/components/brand/Monogram";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { LeafMark } from "@/components/ui/LeafMark";
import { sections, site } from "@/content/site";
import { cn } from "@/lib/cn";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  isHome: boolean;
  active: string | null;
};

const ease = [0.76, 0, 0.24, 1] as const;
const easeOut = [0.16, 1, 0.3, 1] as const;

export function MobileMenu({ open, onClose, isHome, active }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const focusable = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusable()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onResize = () => {
      if (window.matchMedia("(min-width: 64rem)").matches) onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={panelRef}
          id="menu-principal"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-surface="blueprint"
          className="bg-blueprint fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain text-ediv-text lg:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease } }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="container-site @container flex h-[var(--header)] shrink-0 items-center justify-between gap-1">
            <span className="flex items-center gap-3">
              <Monogram className="size-7 shrink-0" />
              <span className="text-[1.05rem] font-[620] font-expanded leading-[1.15] tracking-[-0.02em] @max-[19.5rem]:text-[0.92rem]">{site.name}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-ediv-border px-4 text-[0.95rem] @max-[18rem]:px-3.5 font-[580] font-wide transition-colors hover:bg-ediv-hover active:bg-ediv-hover"
            >
              <X aria-hidden className="size-4" strokeWidth={1.75} />
              <span className="@max-[18rem]:sr-only">Fechar</span>
            </button>
          </div>

          {/* The sections grow from a stem, as in the timeline; the current one is the solid leaf. */}
          <nav aria-label="Seções" className="container-site flex flex-1 flex-col justify-center py-[clamp(0.25rem,2svh,1rem)]">
            <div className="relative pl-10">
              <motion.span
                aria-hidden
                className="absolute inset-y-0 left-0 w-0.5 origin-top rounded-full bg-ediv-accent"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.9, delay: 0.22, ease: easeOut }}
              />
              <ul>
                {sections.map((section, index) => {
                  const isActive = active === section.id;
                  const className = cn(
                    "flex min-h-11 items-center py-[clamp(0.35rem,1.7svh,1.1rem)] text-[clamp(1.5rem,5.2svh,2.75rem)] font-[560] font-wide leading-none tracking-[-0.03em] transition-colors active:text-ediv-accent",
                    isActive && "text-ediv-accent",
                  );
                  const delay = 0.26 + index * 0.07;
                  return (
                    <li key={section.id} className="relative">
                      <motion.span
                        aria-hidden
                        className="absolute -left-[2.68rem] top-1/2 -mt-[1.2rem] origin-[16%_84%]"
                        initial={{ scale: 0, rotate: -60 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.8, delay, ease: easeOut }}
                      >
                        <LeafMark filled={isActive} className="block size-7" />
                      </motion.span>
                      <motion.div
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay, ease: easeOut }}
                      >
                        {isHome ? (
                          <a href={`#${section.id}`} onClick={onClose} className={className}>
                            {section.label}
                          </a>
                        ) : (
                          <Link href={`/#${section.id}`} onClick={onClose} className={className} transitionTypes={["nav-back"]}>
                            {section.label}
                          </Link>
                        )}
                      </motion.div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          <motion.div
            className="container-site @container grid shrink-0 grid-cols-2 gap-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.45 }}
          >
            <SocialLink href={site.contact.linkedin} label="LinkedIn" icon={<LinkedInIcon className="size-4 shrink-0 @max-[13.5rem]:hidden" />} />
            <SocialLink href={site.contact.github} label="GitHub" icon={<GitHubIcon className="size-4 shrink-0 @max-[13.5rem]:hidden" />} />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-ediv-border px-3 text-[0.95rem] font-[580] font-wide transition-colors hover:bg-ediv-hover active:bg-ediv-hover"
    >
      {icon}
      {label}
      <ArrowUpRight aria-hidden className="size-4 shrink-0 @max-[18.9rem]:hidden" strokeWidth={1.75} />
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
