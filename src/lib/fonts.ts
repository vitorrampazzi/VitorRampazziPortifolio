import { Archivo, Martian_Mono } from "next/font/google";

/**
 * Archivo carries the whole interface. Its width axis (62–125) lets the same
 * family work as a wide, technical display face and as a calm text face.
 */
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

/**
 * Martian Mono appears only where the page shows its own blueprint:
 * specs, coordinates and annotations.
 */
export const martianMono = Martian_Mono({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-martian",
});
