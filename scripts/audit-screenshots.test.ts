import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { discoverRoutes, screenshotFilename, VIEWPORTS } from './audit-screenshots.ts';

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'audit-screenshots-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

const html = '<!doctype html><html></html>';

describe('discoverRoutes', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('returns the fixed routes when dist has no posts or videos', () => {
    const dir = fixture({ 'index.html': html });
    cleanup.push(dir);
    const names = discoverRoutes(dir).map((r) => r.name);
    assert.deepEqual(names.sort(), ['about', 'design', 'home', 'topics']);
  });

  it('picks the first post and first video alphabetically', () => {
    const dir = fixture({
      'index.html': html,
      'posts/zeta-post/index.html': html,
      'posts/alpha-post/index.html': html,
      'videos/zulu-video/index.html': html,
      'videos/bravo-video/index.html': html,
    });
    cleanup.push(dir);
    const routes = discoverRoutes(dir);
    const post = routes.find((r) => r.name.startsWith('posts-'));
    const video = routes.find((r) => r.name.startsWith('videos-'));
    assert.equal(post?.path, '/posts/alpha-post/');
    assert.equal(video?.path, '/videos/bravo-video/');
  });

  it('skips collections that exist as a directory but contain no index.html', () => {
    const dir = fixture({
      'index.html': html,
      'posts/empty-dir/orphan.txt': 'x',
    });
    cleanup.push(dir);
    const routes = discoverRoutes(dir);
    assert.equal(
      routes.find((r) => r.name.startsWith('posts-')),
      undefined,
    );
  });
});

describe('screenshotFilename', () => {
  it('joins route and viewport with double underscore and .png', () => {
    const file = screenshotFilename(
      { name: 'home', path: '/' },
      { name: 'mobile', width: 320, height: 568 },
    );
    assert.equal(file, 'home__mobile.png');
  });
});

describe('VIEWPORTS', () => {
  it('includes 320 / 768 / 1280 widths', () => {
    const widths = VIEWPORTS.map((v) => v.width).sort((a, b) => a - b);
    assert.deepEqual(widths, [320, 768, 1280]);
  });
});
