// Layer 1 CSP-compliance gate.
// Scans dist/**/*.html for inline content that the shipped CSP would block at
// runtime. Complements check:headers (which validates the .htaccess directives)
// and check:origins (which catches cross-origin loaded resources).
//
// The CSP in public/.htaccess forbids 'unsafe-inline' for both script-src and
// style-src, so the following are violations:
//   - style="..." attributes
//   - <style>...</style> blocks
//   - <script>...</script> with executable inline content
//   - Inline event handlers (onclick=, onload=, etc.)
//   - javascript: URLs in href/src/formaction/action
//
// Cross-origin loads (img/script/font/etc. from non-self hosts) are out of
// scope here — that's check:origins. This gate is purely about inline content
// emitted by our own templates, which is what slipped through the previous
// gate (Shiki's inline style="..." attrs reached production).
//
// Why hardcode the rules instead of parsing CSP from .htaccess? The CSP is
// intentionally strict and stable (see docs/SECURITY.md). check:headers
// ensures the .htaccess directives don't drift; coupling the two gates via
// parsing would add complexity for no win. If the CSP ever relaxes, update
// both gates together.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { walk } from './lib/walk.ts';

export type CspViolationKind =
  | 'inline-style-attr'
  | 'inline-style-block'
  | 'inline-script'
  | 'inline-event-handler'
  | 'javascript-url';

export type CspViolation = {
  file: string;
  kind: CspViolationKind;
  snippet: string;
};

export type CspCheck = {
  violations: CspViolation[];
  scannedCount: number;
};

// <script type="..."> values the browser does not execute, and which are
// therefore not blocked by script-src 'self'. JSON-LD is the relevant one
// (BlogPosting schema, per docs/WEB_STANDARDS.md §SEO hygiene).
const NON_EXECUTABLE_SCRIPT_TYPES: ReadonlySet<string> = new Set([
  'application/ld+json',
  'application/json',
]);

const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
const STYLE_ATTR_RE = /<[^>]*?\sstyle\s*=\s*("[^"]*"|'[^']*')[^>]*>/gi;
const STYLE_BLOCK_RE = /<style\b[^>]*>[\s\S]*?<\/style\s*>/gi;
const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const EVENT_HANDLER_RE = /<[^>]*?\son[a-z]+\s*=\s*("[^"]*"|'[^']*')[^>]*>/gi;
const JS_URL_RE =
  /\b(?:href|src|formaction|action)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi;
const TYPE_ATTR_RE = /\btype\s*=\s*("([^"]*)"|'([^']*)')/i;
const SRC_ATTR_RE = /\bsrc\s*=/i;

const SCANNABLE = /\.html$/;

function snippet(s: string, max = 120): string {
  const collapsed = s.replace(/\s+/g, ' ').trim();
  return collapsed.length > max ? collapsed.slice(0, max) + '…' : collapsed;
}

function findViolations(file: string, raw: string): CspViolation[] {
  const content = raw.replace(HTML_COMMENT_RE, '');
  const out: CspViolation[] = [];
  for (const m of content.matchAll(STYLE_ATTR_RE)) {
    out.push({ file, kind: 'inline-style-attr', snippet: snippet(m[0]) });
  }
  for (const m of content.matchAll(STYLE_BLOCK_RE)) {
    out.push({ file, kind: 'inline-style-block', snippet: snippet(m[0]) });
  }
  for (const m of content.matchAll(SCRIPT_RE)) {
    const attrs = m[1] ?? '';
    const body = (m[2] ?? '').trim();
    if (SRC_ATTR_RE.test(attrs)) continue;
    if (body.length === 0) continue;
    const typeMatch = attrs.match(TYPE_ATTR_RE);
    const type = (typeMatch?.[2] ?? typeMatch?.[3] ?? '').trim().toLowerCase();
    if (NON_EXECUTABLE_SCRIPT_TYPES.has(type)) continue;
    out.push({ file, kind: 'inline-script', snippet: snippet(m[0]) });
  }
  for (const m of content.matchAll(EVENT_HANDLER_RE)) {
    out.push({ file, kind: 'inline-event-handler', snippet: snippet(m[0]) });
  }
  for (const m of content.matchAll(JS_URL_RE)) {
    out.push({ file, kind: 'javascript-url', snippet: snippet(m[0]) });
  }
  return out;
}

export function checkCsp(distDir: string): CspCheck {
  const files = walk(distDir);
  const violations: CspViolation[] = [];
  let scannedCount = 0;
  for (const file of files) {
    if (!SCANNABLE.test(file)) continue;
    scannedCount++;
    const content = readFileSync(file, 'utf8');
    violations.push(...findViolations(file, content));
  }
  return { violations, scannedCount };
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const distDir = 'dist';
  let result: CspCheck;
  try {
    result = checkCsp(distDir);
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(`check:csp — ${distDir}/ not found. Run \`npm run build\` first.`);
      process.exit(2);
    }
    throw err;
  }
  if (result.violations.length > 0) {
    console.error('check:csp — inline content that the shipped CSP would block:');
    for (const v of result.violations) {
      console.error(`  [${v.kind}] ${v.file}\n    ${v.snippet}`);
    }
    console.error(
      `\n${result.violations.length} violation(s). The shipped CSP forbids 'unsafe-inline' for` +
        ` script-src and style-src (see public/.htaccess and docs/SECURITY.md). Move inline` +
        ` styles to a stylesheet, replace inline scripts with <script src="...">, and remove` +
        ` on*= event handlers.`,
    );
    process.exit(1);
  }
  console.log(`✓ check:csp — no inline-CSP violations in ${result.scannedCount} HTML file(s).`);
}
