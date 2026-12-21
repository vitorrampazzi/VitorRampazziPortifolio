"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { Monogram } from "@/components/brand/Monogram";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/icons";
import { sections, site } from "@/content/site";
import { cn } from "@/lib/cn";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  isHome: boolean;
  active: string | null;
};

const ease = [0.76, 0, 0.24, 1] as const;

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
          className="bg-blueprint fixed inset-0 z-[60] flex flex-col overflow-y-auto text-ediv-text lg:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease } }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="container-site flex h-[4.5rem] shrink-0 items-center justify-between">
            <span className="flex items-center gap-3">
              <Monogram className="size-7" />
              <span className="text-[1.05rem] font-[620] font-expanded tracking-[-0.02em]">{site.name}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-ediv-border px-4 text-[0.95rem] font-[580] font-wide transition-colors hover:bg-ediv-hover"
            >
              <X aria-hidden className="size-4" strokeWidth={1.75} />
              Fechar
            </button>
          </div>

          <nav aria-label="Seções" className="container-site flex flex-1 flex-col justify-center py-10">
            <ul className="flex flex-col">
              {sections.map((section, index) => {
                const isActive = active === section.id;
                const className =
                  "group flex items-center gap-4 border-b border-ediv-line py-4 text-[clamp(2rem,1.4rem+3vw,3rem)] font-[560] font-wide leading-none tracking-[-0.03em]";
                const content = (
                  <>
                    <span
                      aria-hidden
                      className={cn(
                        "size-2.5 shrink-0 border border-ediv-accent transition-colors",
                        isActive ? "bg-ediv-accent" : "bg-transparent group-hover:bg-ediv-accent/40",
                      )}
                    />
                    {section.label}
                  </>
                );
                return (
                  <motion.li
                    key={section.id}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.18 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {isHome ? (
                      <a href={`#${section.id}`} onClick={onClose} className={className}>
                        {content}
                      </a>
                    ) : (
                      <Link href={`/#${section.id}`} onClick={onClose} className={className} transitionTypes={["nav-back"]}>
                        {content}
                      </Link>
                    )}
                  </motion.li>
                );
              })}
            </ul>
          </nav>

          <motion.div
            className="container-site flex shrink-0 flex-wrap gap-3 pb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.45 }}
          >
            <SocialLink href={site.contact.linkedin} label="LinkedIn" icon={<LinkedInIcon className="size-4" />} />
            <SocialLink href={site.contact.github} label="GitHub" icon={<GitHubIcon className="size-4" />} />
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
      className="inline-flex h-11 items-center gap-2.5 rounded-full border border-ediv-border px-5 text-[0.95rem] font-[580] font-wide transition-colors hover:bg-ediv-hover"
    >
      {icon}
      {label}
      <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
