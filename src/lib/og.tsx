import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import { ediv } from "@/styles/ediv-tokens";

/** Share images: 1200 x 630, the size LinkedIn, X and others expect. */
export const ogSize = { width: 1200, height: 630 };

/** Token hex with a transparency, in rgba (Satori does not read color-mix). */
function withOpacity(hex: string, opacity: number) {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${opacity})`;
}

export async function loadOgFonts() {
  const dir = join(process.cwd(), "src", "assets", "fonts");
  const [regular, semi, expanded, mono] = await Promise.all([
    readFile(join(dir, "archivo-400.woff")),
    readFile(join(dir, "archivo-semiexpanded-600.woff")),
    readFile(join(dir, "archivo-expanded-700.woff")),
    readFile(join(dir, "martian-mono-400.woff")),
  ]);
  return [
    { name: "Archivo", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Archivo SemiExpanded", data: semi, weight: 600 as const, style: "normal" as const },
    { name: "Archivo Expanded", data: expanded, weight: 700 as const, style: "normal" as const },
    { name: "Martian Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

function Glyph({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill={color}>
      <polygon points="10.33,12 15.67,12 30.5,51.55 30.5,52 25.5,52" />
      <rect x="25.5" y="12" width="5" height="40" />
      <path d="M28 12H40A11.25 11.25 0 0 1 40 34.5H28V29.5H40A6.25 6.25 0 0 0 40 17H28Z" />
      <polygon points="32.875,32 39.125,32 54.125,52 47.875,52" />
    </svg>
  );
}

type OgCardProps = {
  /** Small line above the title, e.g. the project type. */
  kicker: string;
  title: string;
  /** Line at the bottom left. */
  footer: string;
};

/** Blueprint share card: accent grid, monogram, title and address. */
export function OgCard({ kicker, title, footer }: OgCardProps) {
  const host = new URL(siteUrl).host;
  const long = title.length > 34;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: ediv.graphicSurface,
        color: ediv.text,
        fontFamily: "Archivo",
      }}
    >
      {Array.from({ length: 11 }, (_, index) => (
        <div
          key={`v${index}`}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: (index + 1) * 100,
            width: 1,
            backgroundColor: withOpacity(ediv.accent, 0.12),
          }}
        />
      ))}
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={`h${index}`}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: (index + 1) * 100 - 15,
            height: 1,
            backgroundColor: withOpacity(ediv.accent, 0.12),
          }}
        />
      ))}

      {/* Moldura à direita: termina acima da linha de baixo, onde fica o endereço. */}
      <div
        style={{
          position: "absolute",
          right: 72,
          top: 64,
          width: 328,
          height: 420,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `2px dashed ${withOpacity(ediv.accent, 0.45)}`,
          borderRadius: 28,
        }}
      >
        <Glyph size={260} color={withOpacity(ediv.accent, 0.16)} />
      </div>

      {/* Satori não aceita `inset`: os quatro lados precisam ser explícitos. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: ediv.surface,
              borderRadius: 14,
            }}
          >
            <Glyph size={46} color={ediv.accent} />
          </div>
          <div style={{ fontFamily: "Archivo SemiExpanded", fontSize: 30, letterSpacing: -0.5 }}>{site.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div style={{ fontFamily: "Martian Mono", fontSize: 20, color: ediv.muted }}>{kicker}</div>
          <div
            style={{
              marginTop: 22,
              fontFamily: "Archivo Expanded",
              fontSize: long ? 58 : 74,
              lineHeight: 1.02,
              letterSpacing: -2,
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ fontSize: 24, color: ediv.muted, maxWidth: 600 }}>{footer}</div>
          <div
            style={{
              fontFamily: "Martian Mono",
              fontSize: 18,
              padding: "8px 14px",
              backgroundColor: ediv.text,
              color: ediv.canvas,
              borderRadius: 8,
            }}
          >
            {host}
          </div>
        </div>
      </div>
    </div>
  );
}
