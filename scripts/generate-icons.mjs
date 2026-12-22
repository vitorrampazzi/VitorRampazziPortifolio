/**
 * Generates favicon.ico, apple-icon.png and the manifest icons from the VR glyph.
 * Run with `npm run icons` after changing the monogram. Output is committed.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Cor do fundo: o --ediv-primary de src/styles/ediv-tokens.css.
const PRIMARY = "#28665f";

const glyph = `<polygon points="10.33,12 15.67,12 30.5,51.55 30.5,52 25.5,52"/><rect x="25.5" y="12" width="5" height="40"/><path d="M28 12H40A11.25 11.25 0 0 1 40 34.5H28V29.5H40A6.25 6.25 0 0 0 40 17H28Z"/><polygon points="32.875,32 39.125,32 54.125,52 47.875,52"/>`;

/** Rounded tile, used for the favicon. */
const rounded = await readFile(join(root, "src", "app", "icon.svg"));

/** Full-bleed tile with the glyph scaled around the center (apple and maskable icons). */
const square = (scale) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${PRIMARY}"/><g fill="#fff" transform="translate(32 32) scale(${scale}) translate(-32.23 -32)">${glyph}</g></svg>`,
  );

async function png(svg, size) {
  return sharp(svg, { density: Math.ceil((72 * size) / 64) * 2 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** ICO container with PNG-compressed entries (supported by all current browsers). */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

// Node's fs handles long Windows paths; write buffers instead of sharp.toFile.
async function save(relative, data) {
  const target = join(root, relative);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
  console.log(`  ${relative} (${data.length} bytes)`);
}

const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(icoSizes.map(async (size) => ({ size, data: await png(rounded, size) })));

await save("src/app/favicon.ico", ico(icoImages));
await save("src/app/apple-icon.png", await png(square(0.92), 180));
await save("public/icons/icon-192.png", await png(rounded, 192));
await save("public/icons/icon-512.png", await png(rounded, 512));
await save("public/icons/icon-maskable-512.png", await png(square(0.72), 512));
