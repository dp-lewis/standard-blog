import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { walk } from './walk.ts';

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'walk-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

describe('walk', () => {
  const cleanup: string[] = [];
  after(() => {
    for (const d of cleanup) rmSync(d, { recursive: true, force: true });
  });

  it('returns every file in a flat directory', () => {
    const dir = fixture({ 'a.txt': '', 'b.txt': '' });
    cleanup.push(dir);
    const found = walk(dir)
      .map((p) => p.replace(dir, ''))
      .sort();
    assert.deepEqual(found.length, 2);
  });

  it('walks into subdirectories', () => {
    const dir = fixture({
      'a.txt': '',
      'sub/b.txt': '',
      'sub/deeper/c.txt': '',
    });
    cleanup.push(dir);
    const found = walk(dir);
    assert.equal(found.length, 3);
  });

  it('returns an empty array for an empty directory', () => {
    const dir = mkdtempSync(join(tmpdir(), 'walk-empty-'));
    cleanup.push(dir);
    assert.deepEqual(walk(dir), []);
  });
});
