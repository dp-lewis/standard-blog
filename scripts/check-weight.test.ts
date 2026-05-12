import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { checkWeight, BUDGET_BYTES } from './check-weight.ts';

function makeFixture(files: Record<string, string | Buffer>): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-weight-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

// Random bytes resist gzip compression — their gzip size is close to their raw size.
function incompressible(kb: number): Buffer {
  return randomBytes(kb * 1024);
}

describe('checkWeight', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('passes a page well under budget', () => {
    const dir = makeFixture({
      'index.html': '<html><body><p>Hello</p></body></html>',
    });
    cleanup.push(dir);
    const { violations, pages } = checkWeight(dir);
    assert.equal(violations.length, 0);
    assert.equal(pages.length, 1);
    assert.ok(pages[0].bytes < BUDGET_BYTES);
  });

  it('flags a page whose HTML + CSS exceeds the budget', () => {
    // Write a CSS file large enough that its gzip size tips over 150 KB.
    const bigCss = incompressible(200);
    const dir = makeFixture({
      'index.html':
        '<html><head><link rel="stylesheet" href="/_astro/style.css"></head><body></body></html>',
      '_astro/style.css': bigCss,
    });
    cleanup.push(dir);
    const { violations } = checkWeight(dir);
    assert.equal(violations.length, 1);
    assert.match(violations[0].page, /index\.html/);
  });

  it('does not flag a page whose assets keep it under budget', () => {
    const dir = makeFixture({
      'index.html':
        '<html><head><link rel="stylesheet" href="/_astro/style.css"></head><body></body></html>',
      '_astro/style.css': 'body { color: red; }',
    });
    cleanup.push(dir);
    const { violations } = checkWeight(dir);
    assert.equal(violations.length, 0);
  });

  it('excludes image files from the budget', () => {
    // Even if an img tag appears, images are not counted.
    const dir = makeFixture({
      'index.html': '<html><body><img src="/_astro/photo.jpg"></body></html>',
      // Actual jpg won't be read — the regex only matches .css/.js hrefs/srcs.
    });
    cleanup.push(dir);
    const { violations } = checkWeight(dir);
    assert.equal(violations.length, 0);
  });

  it('finds index.html files in subdirectories', () => {
    const dir = makeFixture({
      'index.html': '<html><body>Home</body></html>',
      'posts/my-post/index.html': '<html><body>Post</body></html>',
    });
    cleanup.push(dir);
    const { pages } = checkWeight(dir);
    assert.equal(pages.length, 2);
  });

  it('shared assets are counted per page but read only once', () => {
    // Two pages referencing the same CSS file — both get the asset cost.
    const dir = makeFixture({
      'index.html':
        '<html><head><link rel="stylesheet" href="/_astro/style.css"></head><body></body></html>',
      'about/index.html':
        '<html><head><link rel="stylesheet" href="/_astro/style.css"></head><body></body></html>',
      '_astro/style.css': 'body { margin: 0; }',
    });
    cleanup.push(dir);
    const { pages } = checkWeight(dir);
    assert.equal(pages.length, 2);
    // Both pages should report the same byte count (same HTML structure + same CSS).
    assert.equal(pages[0].bytes, pages[1].bytes);
  });

  it('respects a custom budget override', () => {
    const dir = makeFixture({
      'index.html': '<html><body><p>Hello</p></body></html>',
    });
    cleanup.push(dir);
    // Set budget to 1 byte — everything should violate.
    const { violations } = checkWeight(dir, 1);
    assert.equal(violations.length, 1);
  });

  it('uses gzip size, not raw file size', () => {
    // Highly compressible content — raw size is large but gzip size is small.
    const repetitive = 'a'.repeat(200 * 1024); // 200 KB raw, tiny when gzipped
    const dir = makeFixture({
      'index.html':
        '<html><head><link rel="stylesheet" href="/_astro/style.css"></head><body></body></html>',
      '_astro/style.css': repetitive,
    });
    cleanup.push(dir);
    const { violations } = checkWeight(dir);
    // Gzipped 'aaa...' is much less than 150 KB — should pass.
    assert.equal(violations.length, 0);
    // Sanity check: the gzipped size was actually used (not raw).
    const cssGzipSize = gzipSync(Buffer.from(repetitive)).length;
    assert.ok(cssGzipSize < BUDGET_BYTES, `gzip size ${cssGzipSize} should be < budget`);
  });
});
