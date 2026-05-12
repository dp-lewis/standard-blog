import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkMeta, checkPage } from './check-meta.ts';

// Default head fragments for a well-formed page. Each test overrides one entry
// (a replacement string, or '' to drop the tag entirely) to exercise a failure.
const HEAD: Record<string, string> = {
  title: '<title>Hello — David Lewis</title>',
  'og:title': '<meta property="og:title" content="Hello — David Lewis" />',
  'og:description': '<meta property="og:description" content="A short summary of the post." />',
  'og:type': '<meta property="og:type" content="article" />',
  'og:url': '<meta property="og:url" content="https://david-lewis.com/posts/hello/" />',
  'og:image':
    '<meta property="og:image" content="https://david-lewis.com/_astro/cover.abc.jpeg" />',
  'og:image:alt': '<meta property="og:image:alt" content="A photograph of a desk" />',
  'twitter:card': '<meta name="twitter:card" content="summary_large_image" />',
};

function page(overrides: Record<string, string> = {}): string {
  const head = Object.entries({ ...HEAD, ...overrides })
    .map(([, html]) => html)
    .join('\n');
  return `<!doctype html><html lang="en"><head>${head}</head><body><p>x</p></body></html>`;
}

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-meta-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

describe('checkPage', () => {
  it('passes a well-formed page', () => {
    assert.deepEqual(checkPage('index.html', page()), []);
  });

  it('flags a missing og:image (the share-with-no-image case)', () => {
    const problems = checkPage('index.html', page({ 'og:image': '' }));
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /og:image/);
  });

  it('flags a missing og:description (the share-with-no-intro case)', () => {
    const problems = checkPage('index.html', page({ 'og:description': '' }));
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /og:description/);
  });

  it('flags a relative og:image URL', () => {
    const problems = checkPage(
      'index.html',
      page({ 'og:image': '<meta property="og:image" content="/og-default.png" />' }),
    );
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /og:image .*absolute/);
  });

  it('flags a relative og:url', () => {
    const problems = checkPage(
      'index.html',
      page({ 'og:url': '<meta property="og:url" content="/posts/hello/" />' }),
    );
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /og:url .*absolute/);
  });

  it('flags an unexpected og:type', () => {
    const problems = checkPage(
      'index.html',
      page({ 'og:type': '<meta property="og:type" content="profile" />' }),
    );
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /og:type/);
  });

  it('flags an unexpected twitter:card value', () => {
    const problems = checkPage(
      'index.html',
      page({ 'twitter:card': '<meta name="twitter:card" content="summary" />' }),
    );
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /twitter:card/);
  });

  it('flags an empty og:title', () => {
    const problems = checkPage(
      'index.html',
      page({ 'og:title': '<meta property="og:title" content="" />' }),
    );
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /og:title/);
  });

  it('flags a missing <title>', () => {
    const problems = checkPage('index.html', page({ title: '' }));
    assert.equal(problems.length, 1);
    assert.match(problems[0].detail, /<title>/);
  });

  it('reads meta content regardless of attribute order', () => {
    const problems = checkPage(
      'index.html',
      page({ 'og:image': '<meta content="https://david-lewis.com/x.jpeg" property="og:image">' }),
    );
    assert.deepEqual(problems, []);
  });

  it('reports several problems at once', () => {
    const problems = checkPage(
      'index.html',
      page({ 'og:image': '', 'twitter:card': '', title: '' }),
    );
    assert.equal(problems.length, 3);
  });
});

describe('checkMeta', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('walks subdirectories, scans only .html, and aggregates problems', () => {
    const dir = fixture({
      'index.html': page(),
      'posts/hello/index.html': page({ 'og:image': '' }),
      'feed.xml': '<rss></rss>',
      '_astro/style.css': 'p{color:red}',
    });
    cleanup.push(dir);
    const result = checkMeta(dir);
    assert.equal(result.scannedCount, 2);
    assert.equal(result.problems.length, 1);
    assert.match(result.problems[0].file, /posts[\\/]hello[\\/]index\.html$/);
    assert.match(result.problems[0].detail, /og:image/);
  });
});
