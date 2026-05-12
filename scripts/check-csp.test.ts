import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkCsp } from './check-csp.ts';

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'check-csp-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

const cleanly = (body: string) =>
  `<!doctype html><html><head><title>t</title></head><body>${body}</body></html>`;

describe('checkCsp', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('passes on a clean HTML file', () => {
    const dir = fixture({ 'index.html': cleanly('<p>hello</p>') });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.deepEqual(result.violations, []);
    assert.equal(result.scannedCount, 1);
  });

  it('flags an inline style="..." attribute (the prod-leak case)', () => {
    const dir = fixture({
      'index.html': cleanly('<span style="color: red">x</span>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.equal(result.violations.length, 1);
    assert.equal(result.violations[0].kind, 'inline-style-attr');
  });

  it('flags an inline <style> block', () => {
    const dir = fixture({
      'index.html': cleanly('<style>p { color: red }</style><p>x</p>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.equal(result.violations.length, 1);
    assert.equal(result.violations[0].kind, 'inline-style-block');
  });

  it('flags an executable inline <script>', () => {
    const dir = fixture({
      'index.html': cleanly('<script>console.log(1)</script>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.equal(result.violations.length, 1);
    assert.equal(result.violations[0].kind, 'inline-script');
  });

  it('allows <script src="..."> (external — covered by check:origins)', () => {
    const dir = fixture({
      'index.html': cleanly('<script src="/js/video-facade.js" defer></script>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.deepEqual(result.violations, []);
  });

  it('allows <script type="application/ld+json"> (non-executable, JSON-LD)', () => {
    const dir = fixture({
      'index.html': cleanly(
        '<script type="application/ld+json">{"@context":"https://schema.org"}</script>',
      ),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.deepEqual(result.violations, []);
  });

  it('flags inline event handler attributes (onclick=)', () => {
    const dir = fixture({
      'index.html': cleanly('<button onclick="doStuff()">x</button>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.equal(result.violations.length, 1);
    assert.equal(result.violations[0].kind, 'inline-event-handler');
  });

  it('flags javascript: URLs in href', () => {
    const dir = fixture({
      'index.html': cleanly('<a href="javascript:alert(1)">x</a>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.equal(result.violations.length, 1);
    assert.equal(result.violations[0].kind, 'javascript-url');
  });

  it('does not flag content inside HTML comments', () => {
    const dir = fixture({
      'index.html': cleanly(
        '<!-- example: <span style="color:red">x</span> and <script>1</script> -->',
      ),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.deepEqual(result.violations, []);
  });

  it('does not confuse data-style="..." with style="..."', () => {
    const dir = fixture({
      'index.html': cleanly('<div data-style="loud">x</div>'),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.deepEqual(result.violations, []);
  });

  it('walks subdirectories and only scans .html', () => {
    const dir = fixture({
      'index.html': cleanly('<p>ok</p>'),
      'posts/foo/index.html': cleanly('<span style="x: y">bad</span>'),
      'styles.css': 'p { color: red }',
      'app.js': 'console.log(1)',
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    assert.equal(result.scannedCount, 2);
    assert.equal(result.violations.length, 1);
    assert.match(result.violations[0].file, /posts[\\/]foo[\\/]index\.html$/);
  });

  it('reports multiple violations of different kinds in one pass', () => {
    const dir = fixture({
      'index.html': cleanly(
        '<span style="x">a</span><script>1</script><a href="javascript:0">b</a>',
      ),
    });
    cleanup.push(dir);
    const result = checkCsp(dir);
    const kinds = result.violations.map((v) => v.kind).sort();
    assert.deepEqual(kinds, ['inline-script', 'inline-style-attr', 'javascript-url']);
  });
});
