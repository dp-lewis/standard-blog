// Build-time generator for the default Open Graph card (public/og-default.png).
//
// Slack, Twitter, Facebook and LinkedIn do not render SVG link previews, so the
// source card — defined here as an SVG — is rasterised to a 1200×630 PNG and
// committed to public/ as a source artefact (like public/favicon.ico). Re-run
// `npm run build:og` after editing the template. Not part of `npm run check`:
// the build consumes the committed PNG, it does not regenerate it.
//
// See docs/DECISIONS.md (2026-05-11 — Open Graph link previews) and
// docs/WEB_STANDARDS.md (SEO hygiene). Colours mirror src/styles/tokens.css.

import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';
import sharp from 'sharp';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const BG = '#111111'; // --color-neutral-950
const FG = '#f4f4f4'; // --color-neutral-50
const MUTED = '#aaaaaa'; // --color-neutral-400

export function ogCardSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${BG}"/>
  <text x="96" y="332" font-family="Georgia, 'Times New Roman', serif" font-size="116" font-weight="700" fill="${FG}">David Lewis</text>
  <text x="100" y="430" font-family="Helvetica, Arial, sans-serif" font-size="34" letter-spacing="1" fill="${MUTED}">david-lewis.com</text>
</svg>`;
}

export async function renderOgCard(): Promise<Buffer> {
  return sharp(Buffer.from(ogCardSvg())).png({ compressionLevel: 9 }).toBuffer();
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const outPath = fileURLToPath(new URL('../public/og-default.png', import.meta.url));
  const buffer = await renderOgCard();
  writeFileSync(outPath, buffer);
  console.log(`✓ build:og — wrote ${outPath} (${buffer.length} bytes, ${OG_WIDTH}×${OG_HEIGHT}).`);
}
