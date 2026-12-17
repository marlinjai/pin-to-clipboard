import sharp from "sharp";
import { readFile, copyFile } from "node:fs/promises";

// Manifest toolbar icons (16/48/128): SVG-derived, transparent background -
// stays sharp at 16x16 and reads well against Chrome's toolbar in both
// light and dark mode.
const svg = await readFile("src/assets/icon.svg");
for (const size of [16, 48, 128]) {
  await sharp(svg, { density: 512 })
    .resize(size, size)
    .png()
    .toFile(`src/assets/icon-${size}.png`);
  console.log(`wrote src/assets/icon-${size}.png`);
}

// Keep the listing, website and toolbar on the same approved artwork.
// Leave room around the store artwork while keeping small toolbar icons legible.
await sharp(svg, { density: 512 })
  .resize(96, 96)
  .extend({ top: 16, bottom: 16, left: 16, right: 16, background: "transparent" })
  .png()
  .toFile("src/assets/store-icon.png");
await copyFile("src/assets/icon.svg", "docs/icon.svg");
