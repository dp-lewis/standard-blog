// Layer 1 social-metadata gate.
// Verifies every built HTML page carries a complete link-preview card: a
// non-empty <title>, the Open Graph tags required by docs/WEB_STANDARDS.md
// (§SEO hygiene) — og:title, og:description, og:type, og:url, og:image,
// og:image:alt — and a twitter:card. Without these, shares on Slack, Twitter,
// LinkedIn etc. unfurl with no title, intro, or image.
//
// Complements check:origins / check:headers / check:csp, which scan dist/ for
// other classes of regression. The tags themselves are emitted by
// src/layouts/BaseLayout.astro; this gate is what keeps them there.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { walk } from './lib/walk.ts';

export const SITE_ORIGIN = 'https://david-lewis.com';

export type MetaProblem = { file: string; detail: string };
export type MetaCheck = { problems: MetaProblem[]; scannedCount: number };

const SCANNABLE = /\.html$/;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Extracts the `content` of a <meta> tag identified by `<attr>="<key>"`,
// regardless of attribute order. Returns null if the tag is absent.
function metaContent(html: string, attr: 'property' | 'name', key: string): string | null {
  const tag = html.match(
    new RegExp(`<meta\\b[^>]*\\b${attr}=["']${escapeRegExp(key)}["'][^>]*>`, 'i'),
  )?.[0];
  if (!tag) return null;
  return tag.match(/\bcontent=["']([^"']*)["']/i)?.[1] ?? null;
}

function titleText(html: string): string | null {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m ? m[1].trim() : null;
}

function isAbsoluteSiteUrl(value: string): boolean {
  try {
    return new URL(value).origin === SITE_ORIGIN;
  } catch {
    return false;
  }
}

const OG_TYPES: ReadonlySet<string> = new Set(['website', 'article']);

export function checkPage(file: string, html: string): MetaProblem[] {
  const problems: MetaProblem[] = [];
  const fail = (detail: string) => problems.push({ file, detail });

  const title = titleText(html);
  if (title === null) fail('missing <title>');
  else if (title.length === 0) fail('empty <title>');

  const ogTitle = metaContent(html, 'property', 'og:title');
  if (ogTitle === null) fail('missing og:title');
  else if (ogTitle.trim().length === 0) fail('empty og:title');

  const ogDescription = metaContent(html, 'property', 'og:description');
  if (ogDescription === null) fail('missing og:description');
  else if (ogDescription.trim().length === 0) fail('empty og:description');

  const ogType = metaContent(html, 'property', 'og:type');
  if (ogType === null) fail('missing og:type');
  else if (!OG_TYPES.has(ogType)) fail(`og:type is "${ogType}", expected "website" or "article"`);

  const ogUrl = metaContent(html, 'property', 'og:url');
  if (ogUrl === null) fail('missing og:url');
  else if (!isAbsoluteSiteUrl(ogUrl))
    fail(`og:url is not an absolute ${SITE_ORIGIN} URL: "${ogUrl}"`);

  const ogImage = metaContent(html, 'property', 'og:image');
  if (ogImage === null) fail('missing og:image');
  else if (!isAbsoluteSiteUrl(ogImage))
    fail(`og:image is not an absolute ${SITE_ORIGIN} URL: "${ogImage}"`);

  const ogImageAlt = metaContent(html, 'property', 'og:image:alt');
  if (ogImageAlt === null) fail('missing og:image:alt');
  else if (ogImageAlt.trim().length === 0) fail('empty og:image:alt');

  const twitterCard = metaContent(html, 'name', 'twitter:card');
  if (twitterCard === null) fail('missing twitter:card');
  else if (twitterCard !== 'summary_large_image')
    fail(`twitter:card is "${twitterCard}", expected "summary_large_image"`);

  return problems;
}

export function checkMeta(distDir: string): MetaCheck {
  const problems: MetaProblem[] = [];
  let scannedCount = 0;
  for (const file of walk(distDir)) {
    if (!SCANNABLE.test(file)) continue;
    scannedCount++;
    problems.push(...checkPage(file, readFileSync(file, 'utf8')));
  }
  return { problems, scannedCount };
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const distDir = 'dist';
  let result: MetaCheck;
  try {
    result = checkMeta(distDir);
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(`check:meta — ${distDir}/ not found. Run \`npm run build\` first.`);
      process.exit(2);
    }
    throw err;
  }
  if (result.problems.length > 0) {
    console.error('check:meta — incomplete social metadata in dist/:');
    for (const p of result.problems) {
      console.error(`  ${p.file}\n    ${p.detail}`);
    }
    console.error(
      `\n${result.problems.length} problem(s). Every page needs a complete link-preview card` +
        ` — see docs/WEB_STANDARDS.md (§SEO hygiene). The tags are emitted by` +
        ` src/layouts/BaseLayout.astro; pass \`image\`/\`imageAlt\` from page templates that` +
        ` have a cover or thumbnail.`,
    );
    process.exit(1);
  }
  console.log(`✓ check:meta — complete social metadata in ${result.scannedCount} HTML file(s).`);
}
