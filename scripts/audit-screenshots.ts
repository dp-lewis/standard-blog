// Layer 2 audit support — captures rendered screenshots of the built site at
// three viewports for the design auditor's input. Not a gate; the file lives
// in scripts/ alongside the check-* gates per CODING_STANDARDS.md §2.
//
// Why screenshots and not just HTML+CSS? The design auditor judges things
// visible only in render: typography weight under real fonts, dark-mode
// parity, line-length feel, whether whitespace breathes. Reading the source
// can't tell you a heading "feels heavy"; a screenshot can.
//
// Output goes to .audit/screenshots/ (gitignored). Filenames are
// `<route-name>__<viewport-name>.png`. The auditor consumes whatever is in
// that directory at audit time.
//
// This script does not run in `npm run check`. Run it manually before an audit
// or via the design-auditor agent.

import { createServer, type Server } from 'node:http';
import { readFileSync, readdirSync, mkdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { chromium } from 'playwright';

export type Route = { name: string; path: string };

export type Viewport = { name: string; width: number; height: number };

// Three viewports cover the meaningful cases per docs/DESIGN.md
// (mobile-first, 320px floor) and docs/WEB_STANDARDS.md (Mobile Safari is
// not an afterthought).
export const VIEWPORTS: readonly Viewport[] = [
  { name: 'mobile', width: 320, height: 568 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
];

// Fixed routes that should always be captured. Posts and videos are picked
// dynamically (first alphabetically) from dist/.
const FIXED_ROUTES: readonly Route[] = [
  { name: 'home', path: '/' },
  { name: 'topics', path: '/topics/' },
  { name: 'about', path: '/about/' },
  { name: 'design', path: '/design/' },
];

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

// Pick the first directory entry that contains an index.html, alphabetically.
// Deterministic and zero-config; if a more representative entry is wanted in
// future, accept it as a CLI arg.
function firstEntryRoute(distDir: string, collection: 'posts' | 'videos'): Route | null {
  const root = join(distDir, collection);
  let entries: string[];
  try {
    entries = readdirSync(root).sort();
  } catch {
    return null;
  }
  for (const entry of entries) {
    const indexPath = join(root, entry, 'index.html');
    try {
      if (statSync(indexPath).isFile()) {
        return { name: `${collection}-${entry}`, path: `/${collection}/${entry}/` };
      }
    } catch {
      /* ignore */
    }
  }
  return null;
}

export function discoverRoutes(distDir: string): Route[] {
  const routes = [...FIXED_ROUTES];
  const post = firstEntryRoute(distDir, 'posts');
  if (post) routes.push(post);
  const video = firstEntryRoute(distDir, 'videos');
  if (video) routes.push(video);
  return routes;
}

export function screenshotFilename(route: Route, viewport: Viewport): string {
  return `${route.name}__${viewport.name}.png`;
}

function serveStatic(distDir: string): Promise<{ server: Server; port: number }> {
  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      try {
        const url = new URL(req.url ?? '/', 'http://localhost');
        let pathname = decodeURIComponent(url.pathname);
        if (pathname.endsWith('/')) pathname += 'index.html';
        const safe = join(distDir, pathname).replace(/\0/g, '');
        if (!safe.startsWith(distDir)) {
          res.writeHead(403).end();
          return;
        }
        const body = readFileSync(safe);
        const type = MIME[extname(safe).toLowerCase()] ?? 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length });
        res.end(body);
      } catch {
        res.writeHead(404).end();
      }
    });
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') resolve({ server, port: addr.port });
      else reject(new Error('failed to bind static server'));
    });
  });
}

export async function captureScreenshots(distDir: string, outDir: string): Promise<string[]> {
  mkdirSync(outDir, { recursive: true });
  const routes = discoverRoutes(distDir);
  const { server, port } = await serveStatic(distDir);
  const captured: string[] = [];
  try {
    const browser = await chromium.launch();
    try {
      for (const viewport of VIEWPORTS) {
        const ctx = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 2,
          colorScheme: 'light',
        });
        const page = await ctx.newPage();
        for (const route of routes) {
          await page.goto(`http://127.0.0.1:${port}${route.path}`, { waitUntil: 'load' });
          const file = join(outDir, screenshotFilename(route, viewport));
          await page.screenshot({ path: file, fullPage: true });
          captured.push(file);
        }
        await ctx.close();
      }
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise<void>((r) => server.close(() => r()));
  }
  return captured;
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const distDir = 'dist';
  const outDir = '.audit/screenshots';
  try {
    statSync(distDir);
  } catch {
    console.error(`audit:screenshots — ${distDir}/ not found. Run \`npm run build\` first.`);
    process.exit(2);
  }
  const captured = await captureScreenshots(distDir, outDir);
  console.log(
    `✓ audit:screenshots — captured ${captured.length} screenshot(s) to ${outDir}/.` +
      ` See rubrics/design-audit.md.`,
  );
}
