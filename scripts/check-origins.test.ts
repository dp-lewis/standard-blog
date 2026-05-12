import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { checkOrigins } from './check-origins.ts';

function makeFixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-origins-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

describe('checkOrigins', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('passes a dist with only self-host URLs', () => {
    const dir = makeFixture({
      'index.html':
        '<link rel="canonical" href="https://david-lewis.com/"><meta property="og:url" content="https://david-lewis.com/">',
    });
    cleanup.push(dir);
    const { violations } = checkOrigins(dir);
    assert.equal(violations.length, 0);
  });

  it('flags a third-party <script src>', () => {
    const dir = makeFixture({
      'index.html': '<script src="https://evil.tracker.com/track.js"></script>',
    });
    cleanup.push(dir);
    const { violations } = checkOrigins(dir);
    assert.equal(violations.length, 1);
    assert.match(violations[0].url, /evil\.tracker\.com/);
  });

  it('does not flag URLs inside <a> tags (hyperlinks are allowed)', () => {
    const dir = makeFixture({
      'index.html': '<p>See <a href="https://example.com/article">this article</a>.</p>',
    });
    cleanup.push(dir);
    const { violations } = checkOrigins(dir);
    assert.equal(violations.length, 0);
  });

  it('flags @import to a third-party origin in CSS', () => {
    const dir = makeFixture({
      'main.css': '@import url("https://fonts.googleapis.com/css?family=Inter");',
    });
    cleanup.push(dir);
    const { violations } = checkOrigins(dir);
    assert.equal(violations.length, 1);
    assert.match(violations[0].url, /fonts\.googleapis\.com/);
  });

  it('respects an explicit allowlist', () => {
    const dir = makeFixture({
      'index.html': '<script src="https://allowed.example.com/script.js"></script>',
    });
    cleanup.push(dir);
    const { violations } = checkOrigins(dir, ['allowed.example.com']);
    assert.equal(violations.length, 0);
  });

  it('skips XML files even if they contain non-self URLs', () => {
    const dir = makeFixture({
      'feed.xml': '<rss><item><description>See https://example.com/post</description></item></rss>',
    });
    cleanup.push(dir);
    const { violations } = checkOrigins(dir);
    assert.equal(violations.length, 0);
  });

  it('counts only scannable files', () => {
    const dir = makeFixture({
      'index.html': '<p>hi</p>',
      'styles.css': 'body { color: red; }',
      'feed.xml': '<rss/>',
      'favicon.ico': 'binary',
    });
    cleanup.push(dir);
    const { scannedCount } = checkOrigins(dir);
    assert.equal(scannedCount, 2);
  });
});
