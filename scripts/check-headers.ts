// Layer 1 security-headers gate.
// Verifies the built site ships a .htaccess file with the directives required by
// docs/WEB_STANDARDS.md (Security headers) and docs/SECURITY.md.
// Apache (Dreamhost) reads dist/.htaccess and applies the headers to every response.

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';

export type HeadersCheck = {
  missingFile: boolean;
  missingDirectives: string[];
};

// Each entry is a substring that must appear in the .htaccess file. Substrings
// rather than exact matches so that header values can be tuned without breaking
// the gate (e.g. tightening a Permissions-Policy list), as long as the directive
// is present.
//
// Substrings are format-agnostic where possible — they match both Apache
// (Header always set X "Y") and Cloudflare (X: Y) syntaxes — so the gate
// survives a host swap if we ever do one again.
export const REQUIRED_DIRECTIVES: readonly string[] = [
  // CSP must exist and forbid framing.
  'Content-Security-Policy',
  "default-src 'self'",
  "frame-ancestors 'none'",
  // Other security headers from docs/WEB_STANDARDS.md.
  'Referrer-Policy',
  'strict-origin-when-cross-origin',
  'Permissions-Policy',
  'Strict-Transport-Security',
  'max-age=63072000',
  'includeSubDomains',
  'preload',
  'X-Content-Type-Options',
  'nosniff',
];

const HEADERS_FILE = '.htaccess';

export function checkHeaders(distDir: string): HeadersCheck {
  const headersPath = join(distDir, HEADERS_FILE);
  let exists = true;
  try {
    statSync(headersPath);
  } catch {
    exists = false;
  }
  if (!exists) {
    return { missingFile: true, missingDirectives: [] };
  }
  const content = readFileSync(headersPath, 'utf8');
  const missingDirectives = REQUIRED_DIRECTIVES.filter((directive) => !content.includes(directive));
  return { missingFile: false, missingDirectives };
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const distDir = 'dist';
  let result: HeadersCheck;
  try {
    result = checkHeaders(distDir);
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error(`check:headers — ${distDir}/ not found. Run \`npm run build\` first.`);
      process.exit(2);
    }
    throw err;
  }
  if (result.missingFile) {
    console.error(
      `check:headers — ${distDir}/${HEADERS_FILE} not found. The file should live at public/${HEADERS_FILE} and be copied to dist/ at build time.`,
    );
    process.exit(1);
  }
  if (result.missingDirectives.length > 0) {
    console.error('check:headers — missing required directive(s) in .htaccess:');
    for (const d of result.missingDirectives) {
      console.error(`  ${d}`);
    }
    console.error(
      `\n${result.missingDirectives.length} missing. See docs/WEB_STANDARDS.md (Security headers) for the full list.`,
    );
    process.exit(1);
  }
  console.log('✓ check:headers — all required directives present in .htaccess.');
}
