// Layer 1 rubric-integrity gate.
// Verifies that every rubric in rubrics/ contains all required structural
// markers — sections, criteria identifiers, severity labels, and output-format
// strings. A rubric with missing criteria would cause the reviewer or auditor
// agent to improvise rather than error, silently degrading reviews.

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';

export type RubricResult = { file: string; missing: string[]; checked: number };

const SEVERITY_LADDER = ['`✓`', '`suggest`', '`fix`', '`n/a`'];

// Per-PR reviewers ship-or-don't-ship a diff.
const REVIEW_OUTPUT_FORMAT = ['## Output format', 'SHIP AS IS', 'MINOR REVISIONS', 'NEEDS WORK'];

// Periodic auditors describe drift, not merge readiness.
const AUDIT_OUTPUT_FORMAT = ['## Output format', 'HEALTHY', 'DRIFTING', 'STALE'];

export const POST_REVIEW_REQUIRED: readonly string[] = [
  ...SEVERITY_LADDER,
  '### A. Voice',
  '### B. Opening',
  '### C. Development',
  '### D. Closing',
  '### E. Length',
  '### F. Linking',
  '### G. Code, images, diagrams',
  '### H. Editorial checklist',
  '- A1.',
  '- A2.',
  '- A3.',
  '- A4.',
  '- A5.',
  '- A6.',
  '- A7.',
  '- B1.',
  '- B2.',
  '- C1.',
  '- C2.',
  '- C3.',
  '- C4.',
  '- D1.',
  '- D2.',
  '- E1.',
  '- F1.',
  '- F2.',
  '- F3.',
  '- G1.',
  '- G2.',
  '- G3.',
  '- G4.',
  '- H1.',
  '- H2.',
  '- H3.',
  '- H4.',
  '- H5.',
  '- H6.',
  '- H7.',
  ...REVIEW_OUTPUT_FORMAT,
];

export const CODE_REVIEW_REQUIRED: readonly string[] = [
  ...SEVERITY_LADDER,
  '### A. Language and tooling',
  '### B. File placement and naming',
  '### C. Script pattern',
  '### D. Dependencies',
  '### E. Comments',
  '### F. Logic placement',
  '### G. Astro conventions',
  '- A1.',
  '- A2.',
  '- A3.',
  '- B1.',
  '- B2.',
  '- B3.',
  '- C1.',
  '- C2.',
  '- C3.',
  '- C4.',
  '- C5.',
  '- D1.',
  '- D2.',
  '- D3.',
  '- E1.',
  '- E2.',
  '- E3.',
  '- F1.',
  '- F2.',
  '- G1.',
  '- G2.',
  '- G3.',
  '- G4.',
  ...REVIEW_OUTPUT_FORMAT,
];

export const ARCHITECTURE_AUDIT_REQUIRED: readonly string[] = [
  ...SEVERITY_LADDER,
  '### A. Standards drift',
  '### B. Layer 1 / Layer 2 boundary',
  '### C. Abstraction creep',
  '### D. Decisions and gaps',
  '### E. Dependency hygiene',
  '### F. Cross-doc consistency',
  '### G. Build artefact health',
  '- A1.',
  '- A2.',
  '- A3.',
  '- B1.',
  '- B2.',
  '- B3.',
  '- C1.',
  '- C2.',
  '- C3.',
  '- D1.',
  '- D2.',
  '- D3.',
  '- E1.',
  '- E2.',
  '- E3.',
  '- F1.',
  '- F2.',
  '- F3.',
  '- G1.',
  '- G2.',
  '- G3.',
  ...AUDIT_OUTPUT_FORMAT,
];

export const DESIGN_AUDIT_REQUIRED: readonly string[] = [
  ...SEVERITY_LADDER,
  '### A. Personality',
  '### B. Typography',
  '### C. Whitespace',
  '### D. Colour',
  '### E. Photography',
  '### F. Mobile-first',
  '### G. What-to-avoid drift',
  '### H. Open design decisions',
  '- A1.',
  '- A2.',
  '- A3.',
  '- B1.',
  '- B2.',
  '- B3.',
  '- B4.',
  '- B5.',
  '- C1.',
  '- C2.',
  '- C3.',
  '- D1.',
  '- D2.',
  '- D3.',
  '- D4.',
  '- E1.',
  '- E2.',
  '- E3.',
  '- F1.',
  '- F2.',
  '- F3.',
  '- G1.',
  '- G2.',
  '- G3.',
  '- G4.',
  '- H1.',
  '- H2.',
  '- H3.',
  ...AUDIT_OUTPUT_FORMAT,
];

const RUBRICS: ReadonlyArray<{ path: string; required: readonly string[] }> = [
  { path: 'rubrics/post-review.md', required: POST_REVIEW_REQUIRED },
  { path: 'rubrics/code-review.md', required: CODE_REVIEW_REQUIRED },
  { path: 'rubrics/architecture-audit.md', required: ARCHITECTURE_AUDIT_REQUIRED },
  { path: 'rubrics/design-audit.md', required: DESIGN_AUDIT_REQUIRED },
];

export function checkRubric(filePath: string, required: readonly string[]): RubricResult {
  let content: string;
  try {
    statSync(filePath);
    content = readFileSync(filePath, 'utf8');
  } catch {
    return { file: filePath, missing: [`file not found: ${filePath}`], checked: required.length };
  }
  const missing = required.filter((marker) => !content.includes(marker));
  return { file: filePath, missing, checked: required.length };
}

export function checkRubrics(repoRoot: string): RubricResult[] {
  return RUBRICS.map((r) => checkRubric(join(repoRoot, r.path), r.required));
}

const isCLI =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCLI) {
  const results = checkRubrics('.');
  const failures = results.filter((r) => r.missing.length > 0);
  if (failures.length > 0) {
    for (const r of failures) {
      console.error(`check:rubrics — missing marker(s) in ${r.file}:`);
      for (const m of r.missing) console.error(`  ${m}`);
    }
    console.error(
      `\nRubric criteria or structure has changed. If intentional, update the marker list in scripts/check-rubrics.ts to match.`,
    );
    process.exit(1);
  }
  for (const r of results) {
    console.log(`✓ check:rubrics — ${r.file} (${r.checked} markers verified)`);
  }
}
