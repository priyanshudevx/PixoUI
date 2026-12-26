#!/usr/bin/env node
/**
 * Encode Playwright visual baselines (PNG) as base64 text files next to
 * them, so they can be committed through the UTF-8-only snapshot push
 * path. e2e/global-setup.ts decodes them back before tests run.
 *
 * Usage: node scripts/encode-screenshots.mjs
 * Run after: pnpm exec playwright test e2e/visual.spec.ts --update-snapshots
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "e2e",
  "__screenshots__",
);

const entries = await readdir(root, { recursive: true });
let count = 0;
for (const entry of entries) {
  if (!entry.endsWith(".png")) continue;
  const pngPath = path.join(root, entry);
  const data = await readFile(pngPath);
  const encoded = data.toString("base64").replace(/(.{100})/g, "$1\n");
  await writeFile(`${pngPath}.b64`, `${encoded}\n`);
  count += 1;
}
console.log(`encoded ${count} screenshot baselines`);
if (count === 0) process.exit(1);
