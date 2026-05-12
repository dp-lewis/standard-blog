// Layer 1 privacy/analytics gate.
// Fails if any third-party origin appears in the built site.
// Hyperlinks (<a href>) are excluded — they don't load resources on render.
// XML files (sitemap, RSS feed) are skipped — they reference user-facing URLs in content, not loaded assets.
// See docs/STANDARDS.md (Privacy / Analytics) and docs/WEB_STANDARDS.md (Analytics and privacy).

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { walk } from './lib/walk.ts';

export type Violation = { file: string; url: string };
export type CheckResult = { violations: Violation[]; scannedCount: number };

const SELF_HOSTS = ['david-lewis.com'];

// Add origins here only with an explicit, dated reason.
const ALLOWED_ORIGINS: string[] = [
  // 2026-05-09 — YouTube facade on /videos/ pages. youtube-nocookie.com URL appears in
  // /js/video-facade.js but no request is made until the user explicitly clicks play.
  // The iframe is injected dynamically; it never appears in the static HTML. See docs/DECISIONS.md.
  'www.youtube-nocookie.com',
];

const URL_RE = /https?:\/\/[^\s"'<>)]+/g;
const ANCHOR_RE = /<a\b[^>]*>[\s\S]*?<\/a>/gi;
const SCANNABLE = /\.(html|css|js)$/;

function isAllowedHost(host: string, allowed: readonly string[]): boolean {
  return SELF_HOSTS.includes(host) || allowed.includes(host);
}

export function checkOrigins(
  distDir: string,
  allowed: readonly string[] = ALLOWED_ORIGINS,
): CheckResult {
  const files = walk(distDir);
  const violations: Violation[] = [];
  let scannedCount = 0;
  for (const file of files) {
    if (!SCANNABLE.test(file)) continue;
    scannedCount++;
    let content = readFileSync(file, 'utf8');
    if (file.endsWith('.html')) content = content.replace(ANCHOR_RE, '');
    for (const match of content.matchAll(URL_RE)) {
      let host: string;
      try {
        host = new URL(match[0]).host;
      } catch {
        continue;
      }
      if (!isAllowedHost(host, allowed)) {
        violations.push({ file, url: match[0] });
      }
    }
  }
  return { violations, scannedCount };
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const distDir = 'dist';
  let result: CheckResult;
  try {
    result = checkOrigins(distDir);
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(`check:origins — ${distDir}/ not found. Run \`npm run build\` first.`);
      process.exit(2);
    }
    throw err;
  }
  if (result.violations.length > 0) {
    console.error('check:origins — third-party origin(s) found in dist/:');
    for (const v of result.violations) {
      console.error(`  ${v.file}\n    ${v.url}`);
    }
    console.error(
      `\n${result.violations.length} violation(s). The blog ships no third-party resources` +
        ` (see docs/VISION.md and docs/WEB_STANDARDS.md). To allow an origin, add it to` +
        ` ALLOWED_ORIGINS in scripts/check-origins.ts with an explicit reason.`,
    );
    process.exit(1);
  }
  console.log(`✓ check:origins — no third-party origins in ${result.scannedCount} file(s).`);
}
