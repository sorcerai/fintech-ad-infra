#!/usr/bin/env node
/**
 * Export the public site into dist/ from an explicit allowlist.
 *
 * Only the files listed in PUBLIC_FILES are deployed. Everything else in the
 * repository (docs, data, scripts, tests, config, Git metadata) stays private.
 * dist/ is removed first, every input must be a regular file inside the
 * repository (no symlinked files or directories), and any missing or invalid
 * input aborts the export with no dist/ left behind.
 *
 * Usage:
 *   node scripts/export-public.mjs        # or: npm run build
 */

import { copyFileSync, lstatSync, mkdirSync, realpathSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC_FILES = [
  '404.html',
  'index.html',
  'calculator.html',
  'compliance-audit.html',
  'resources/index.html',
  'resources/fintech-mca-ad-compliance-and-special-ad-category-playbook.html',
  'resources/google-ads-financial-services-verification-agency-handover.html',
  'robots.txt',
  'sitemap.xml',
  'c97eeef61a7f1610e4b88657fd7278c4.txt',
];

const repoRoot = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const outDir = join(repoRoot, 'dist');

function fail(message) {
  console.error(`[export-public] ${message}`);
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });

for (const rel of PUBLIC_FILES) {
  const src = join(repoRoot, rel);
  let stat;
  try {
    stat = lstatSync(src);
  } catch {
    fail(`missing public file: ${rel}`);
  }
  if (!stat.isFile() || realpathSync(src) !== src) fail(`not a regular in-repository file: ${rel}`);
}

for (const rel of PUBLIC_FILES) {
  const dest = join(outDir, rel);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(repoRoot, rel), dest);
}

console.log(`[export-public] exported ${PUBLIC_FILES.length} files to dist/`);
