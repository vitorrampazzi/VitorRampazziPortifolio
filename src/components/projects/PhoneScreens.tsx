import type { ImageAsset } from "@/content/types";
import { PhoneFrame, PhonePage } from "./Frames";

/** Screens of a project side by side, one phone at a time, for whoever reads the case on a phone. */
export function PhoneScreens({ images, labelledBy }: { images: ImageAsset[]; labelledBy: string }) {
  return (
    <ul tabIndex={0} aria-labelledby={labelledBy} className="phone-screens">
      {images.map((image) => (
        <li key={image.src}>
          <figure className="phone-screens-item">
            <PhoneFrame>
              <PhonePage image={image} sizes="(max-width: 47.99rem) 62vw, 1px" />
            </PhoneFrame>
            {image.caption ? (
              <figcaption className="mt-5 text-center text-[0.95rem] leading-snug text-ediv-muted">{image.caption}</figcaption>
            ) : null}
          </figure>
        </li>
      ))}
    </ul>
  );
}
