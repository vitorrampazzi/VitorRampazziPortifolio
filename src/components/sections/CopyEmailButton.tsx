"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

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
      aria-label="Copiar e-mail"
      className="relative z-[1] inline-flex size-11 shrink-0 items-center justify-center gap-2 rounded-full border border-ediv-border bg-ediv-graphic-surface text-sm font-[580] font-wide transition-colors hover:border-ediv-control-border active:bg-ediv-hover sm:w-auto sm:px-4 sideways:w-11 sideways:px-0"
    >
      {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" strokeWidth={1.75} />}
      <span aria-live="polite" className="sr-only sm:not-sr-only sideways:sr-only">
        {copied ? "Copiado" : "Copiar"}
      </span>
    </button>
  );
}
