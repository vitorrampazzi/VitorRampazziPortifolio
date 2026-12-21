import Image from "next/image";
import type { CSSProperties } from "react";
import type { ImageAsset } from "@/content/types";
import { cn } from "@/lib/cn";

/** Aspect ratio of the browser viewport drawn by BrowserFrame (16:10). */
const VIEWPORT_RATIO = 10 / 16;

type BrowserFrameProps = {
  image: ImageAsset;
  /** Address shown in the bar, e.g. "escoladodividendo.com.br". */
  address?: string;
  sizes: string;
  preload?: boolean;
  /** Scroll through a tall capture when the parent `.group` is hovered. */
  scrollOnHover?: boolean;
  className?: string;
};

export function BrowserFrame({ image, address, sizes, preload, scrollOnHover, className }: BrowserFrameProps) {
  const visible = (VIEWPORT_RATIO * image.width) / image.height;
  const shift = scrollOnHover && visible < 1 ? (1 - visible) * 100 : 0;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[1rem] border border-ediv-border bg-ediv-surface shadow-[0_40px_80px_-48px_color-mix(in_srgb,var(--ediv-text)_55%,transparent)] lg:rounded-[1.25rem]",
        className,
      )}
    >
      <div className="flex h-9 items-center border-b border-ediv-line bg-ediv-inset px-3 lg:h-10">
        {address ? (
          <span className="mx-auto flex h-6 max-w-[70%] items-center truncate rounded-full bg-ediv-canvas px-3 text-[0.72rem] text-ediv-muted">
            {address}
          </span>
        ) : null}
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-ediv-surface">
        <div
          className={cn(
            "absolute inset-x-0 top-0",
            shift > 0 &&
              "transition-[translate] duration-[1200ms] ease-in-out-quart motion-safe:group-hover:[translate:0_var(--shift)] motion-safe:group-hover:duration-[7000ms] motion-safe:group-focus-visible:[translate:0_var(--shift)] motion-safe:group-focus-visible:duration-[7000ms]",
          )}
          style={shift > 0 ? ({ "--shift": `-${shift.toFixed(2)}%` } as CSSProperties) : undefined}
        >
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={sizes}
            quality={85}
            preload={preload}
            className="block h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}

type PhoneFrameProps = {
  image: ImageAsset;
  sizes: string;
  className?: string;
};

export function PhoneFrame({ image, sizes, className }: PhoneFrameProps) {
  return (
    <div className={cn("rounded-[1.6rem] bg-ediv-text p-[5px] shadow-[0_40px_60px_-36px_color-mix(in_srgb,var(--ediv-text)_70%,transparent)]", className)}>
      <div className="relative aspect-[390/844] overflow-hidden rounded-[1.3rem] bg-ediv-surface">
        <Image src={image.src} alt={image.alt} fill sizes={sizes} quality={85} className="object-cover object-top" />
      </div>
    </div>
  );
}

/** "https://www.exemplo.com.br/caminho" -> "exemplo.com.br" */
export function displayHost(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}
