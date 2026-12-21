import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { ediv } from "@/styles/ediv-tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}, portfólio`,
    short_name: site.name,
    description: site.description,
    lang: site.locale,
    start_url: "/",
    display: "browser",
    background_color: ediv.canvas,
    theme_color: ediv.canvas,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
