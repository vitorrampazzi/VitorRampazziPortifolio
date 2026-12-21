"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { FINE_POINTER } from "@/lib/use-media-query";

/** Soft light that follows the pointer across the contact section. */
export function ContactLight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    const section = light?.parentElement;
    if (!light || !section || !window.matchMedia(FINE_POINTER).matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      light.style.setProperty("--mx", `${x}px`);
      light.style.setProperty("--my", `${y}px`);
      light.style.opacity = "1";
    };
    const move = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      light.style.opacity = "0";
    };

    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700"
      style={{
        background:
          "radial-gradient(38rem circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--ediv-accent) 14%, transparent), transparent 62%)",
      }}
    />
  );
}

/** Copies the e-mail address and confirms it for sighted and screen reader users. */
export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="relative z-[1] inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-ediv-border px-4 text-sm font-[580] font-wide transition-colors hover:bg-ediv-hover"
    >
      {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" strokeWidth={1.75} />}
      <span aria-live="polite">{copied ? "Copiado" : "Copiar"}</span>
    </button>
  );
}
