import Image from "next/image";
import { Monogram } from "@/components/brand/Monogram";
import { site } from "@/content/site";

/** The photo takes about three quarters of the ring (`--stage` in globals.css). */
const SIZES = "(min-width: 140rem) 45rem, (min-width: 64rem) 29rem, (min-width: 40rem) 20rem, 13rem";

/**
 * Cut-out photo standing inside the disc, with the head above its edge.
 * Without a photo, the disc shows the VR monogram.
 */
export function Portrait() {
  return (
    <div data-portrait="" className="portrait">
      <span aria-hidden="true" data-portrait-disc="" className="portrait-disc" />
      {site.photo ? (
        <div data-portrait-photo="" className="portrait-cut">
          <Image
            src={site.photo.src}
            alt={site.photo.alt}
            width={site.photo.width}
            height={site.photo.height}
            sizes={SIZES}
            quality={85}
            preload
            className="portrait-photo"
          />
        </div>
      ) : (
        <span data-portrait-photo="" className="portrait-monogram text-ediv-accent">
          <Monogram className="size-full" title={site.name} />
        </span>
      )}
    </div>
  );
}
