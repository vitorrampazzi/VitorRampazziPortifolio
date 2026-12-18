import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { OgCard, loadOgFonts, ogSize } from "@/lib/og";

export const alt = `${site.name}: ${site.headline}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<OgCard kicker="portfólio" title={site.headline} footer={site.role} />, {
    ...ogSize,
    fonts: await loadOgFonts(),
  });
}
