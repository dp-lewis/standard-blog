// Layer 1 page-weight gate.
// For each page in dist/, sums the gzip-compressed size of the HTML and its
// linked CSS and JS assets, then compares to the 150 KB budget from
// docs/WEB_STANDARDS.md §Performance. Images are excluded per that spec.

import { readFileSync } from 'node:fs';
import { join, relative, basename } from 'node:path';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { walk } from './lib/walk.ts';

export const BUDGET_BYTES = 150 * 1024;

export type PageResult = { page: string; bytes: number };
export type WeightResult = { violations: PageResult[]; pages: PageResult[] };

const ASSET_HREF_RE = /(?:href|src)="(\/_astro\/[^"]+\.(css|js))"/g;

function gzipSize(filePath: string): number {
  return gzipSync(readFileSync(filePath)).length;
}

export function checkWeight(distDir: string, budgetBytes = BUDGET_BYTES): WeightResult {
  const pages = walk(distDir).filter((p) => basename(p) === 'index.html');
  const results: PageResult[] = [];

  // Cache per-asset gzip size so shared assets aren't re-read per page.
  const assetSizeCache = new Map<string, number>();

  for (const htmlPath of pages) {
    const html = readFileSync(htmlPath, 'utf8');
    let bytes = gzipSize(htmlPath);

    for (const match of html.matchAll(ASSET_HREF_RE)) {
      const assetRelPath = match[1];
      const assetAbsPath = join(distDir, assetRelPath);
      if (!assetSizeCache.has(assetAbsPath)) {
        try {
          assetSizeCache.set(assetAbsPath, gzipSize(assetAbsPath));
        } catch {
          assetSizeCache.set(assetAbsPath, 0);
        }
      }
      bytes += assetSizeCache.get(assetAbsPath)!;
    }

    results.push({ page: relative(distDir, htmlPath), bytes });
  }

  const violations = results.filter((r) => r.bytes > budgetBytes);
  return { violations, pages: results };
}

function fmt(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const distDir = 'dist';
  let result: WeightResult;
  try {
    result = checkWeight(distDir);
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(`check:weight — ${distDir}/ not found. Run \`npm run build\` first.`);
      process.exit(2);
    }
    throw err;
  }
  if (result.violations.length > 0) {
    console.error('check:weight — page(s) exceed the 150 KB transfer budget:');
    for (const v of result.violations) {
      console.error(`  ${v.page}  ${fmt(v.bytes)} (budget: ${fmt(BUDGET_BYTES)})`);
    }
    console.error(`\nSee docs/WEB_STANDARDS.md §Performance. Images are excluded from the budget.`);
    process.exit(1);
  }
  for (const p of result.pages) {
    console.log(`✓ check:weight — ${p.page}  ${fmt(p.bytes)} / ${fmt(BUDGET_BYTES)}`);
  }
}
