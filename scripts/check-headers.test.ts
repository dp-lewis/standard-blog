import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkHeaders, REQUIRED_DIRECTIVES } from './check-headers.ts';

function fixture(content: string | null): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-headers-'));
  if (content !== null) {
    writeFileSync(join(dir, '.htaccess'), content);
  }
  return dir;
}

const FULL = `<IfModule mod_headers.c>
  Header always set Content-Security-Policy "default-src 'self'; frame-ancestors 'none'"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=()"
  Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
  Header always set X-Content-Type-Options "nosniff"
</IfModule>
`;

describe('checkHeaders', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('passes when .htaccess contains every required directive', () => {
    const dir = fixture(FULL);
    cleanup.push(dir);
    const result = checkHeaders(dir);
    assert.equal(result.missingFile, false);
    assert.deepEqual(result.missingDirectives, []);
  });

  it('reports missingFile when .htaccess is absent', () => {
    const dir = fixture(null);
    cleanup.push(dir);
    const result = checkHeaders(dir);
    assert.equal(result.missingFile, true);
    assert.deepEqual(result.missingDirectives, []);
  });

  it('flags a missing CSP frame-ancestors clause', () => {
    const without = FULL.replace("frame-ancestors 'none'", '');
    const dir = fixture(without);
    cleanup.push(dir);
    const result = checkHeaders(dir);
    assert.equal(result.missingFile, false);
    assert.ok(result.missingDirectives.includes("frame-ancestors 'none'"));
  });

  it('flags a missing HSTS preload', () => {
    const without = FULL.replace('preload', 'noprefetch');
    const dir = fixture(without);
    cleanup.push(dir);
    const result = checkHeaders(dir);
    assert.ok(result.missingDirectives.includes('preload'));
  });

  it('flags a missing X-Content-Type-Options', () => {
    const without = FULL.replace('Header always set X-Content-Type-Options "nosniff"', '');
    const dir = fixture(without);
    cleanup.push(dir);
    const result = checkHeaders(dir);
    assert.ok(result.missingDirectives.includes('X-Content-Type-Options'));
    assert.ok(result.missingDirectives.includes('nosniff'));
  });

  it('reports every missing directive at once (not just the first)', () => {
    // Only Referrer-Policy and its value present.
    const dir = fixture(
      '<IfModule mod_headers.c>\n  Header always set Referrer-Policy "strict-origin-when-cross-origin"\n</IfModule>\n',
    );
    cleanup.push(dir);
    const result = checkHeaders(dir);
    const expectedMissing = REQUIRED_DIRECTIVES.filter(
      (d) => d !== 'Referrer-Policy' && d !== 'strict-origin-when-cross-origin',
    );
    assert.deepEqual(result.missingDirectives.sort(), expectedMissing.toSorted());
  });
});
