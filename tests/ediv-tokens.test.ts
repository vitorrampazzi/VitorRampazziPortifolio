import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ediv } from "@/styles/ediv-tokens";

const css = readFileSync(join(process.cwd(), "src", "styles", "ediv-tokens.css"), "utf8");

// Só o bloco :root (tema claro) é espelhado: o site não aplica data-theme="dark".
const rootBlock = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";

function hexValues(block: string) {
  const values: Record<string, string> = {};
  for (const match of block.matchAll(/--ediv-([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)) {
    values[match[1]] = match[2].toLowerCase();
  }
  return values;
}

// controlBorder -> control-border
const toCssName = (key: string) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

describe("espelho ediv-tokens.ts", () => {
  const cssHex = hexValues(rootBlock);

  it("tem os mesmos tokens hex do :root", () => {
    expect(Object.keys(cssHex).sort()).toEqual(Object.keys(ediv).map(toCssName).sort());
  });

  it.each(Object.entries(ediv))("%s é igual ao valor do CSS", (key, value) => {
    expect(cssHex[toCssName(key)]).toBe(value.toLowerCase());
  });
});
