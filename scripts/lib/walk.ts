// Shared utility: recursive directory walker.
// Used by scripts/check-origins.ts, scripts/check-csp.ts, and
// scripts/check-weight.ts. Lives under scripts/lib/ rather than scripts/
// because it is imported, not directly runnable — see CODING_STANDARDS §2.

import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}
