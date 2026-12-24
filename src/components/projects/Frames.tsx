import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { ImageAsset } from "@/content/types";
import { cn } from "@/lib/cn";

/** Aspect ratio of the browser viewport drawn by BrowserFrame (16:10). */
const VIEWPORT_RATIO = 10 / 16;

type BrowserFrameProps = {
  image: ImageAsset;
  /** Address shown in the bar, e.g. "escoladodividendo.com.br". */
  address?: string;
  sizes: string;
  /** Scrolls a tall capture along with the page (see `.capture` in globals.css). */
  scrollThrough?: boolean;
  className?: string;
};

export function BrowserFrame({ image, address, sizes, scrollThrough, className }: BrowserFrameProps) {
  const visible = (VIEWPORT_RATIO * image.width) / image.height;
  const shift = scrollThrough && visible < 1 ? (1 - visible) * 100 : 0;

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
          className={cn("absolute inset-x-0 top-0", shift > 0 && "capture")}
          style={shift > 0 ? ({ "--shift": `-${shift.toFixed(2)}%` } as CSSProperties) : undefined}
        >
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={sizes}
            quality={85}
            className="block h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}

/** Height of the page area of PhoneFrame for each unit of width (see `.phone-*` in globals.css). */
export const PHONE_PAGE_RATIO = 2.055;

/** Phone drawn in proportion to its width. The children fill the page area, below the status bar. */
export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("phone", className)}>
      <div className="phone-body">
        <div className="phone-screen">
          <span aria-hidden="true" className="phone-status">
            <span className="phone-island" />
          </span>
          <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Screenshot at the width of the phone, from its top. */
export function PhonePage({ image, sizes }: { image: ImageAsset; sizes: string }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      quality={85}
      className="block h-auto w-full"
    />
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
