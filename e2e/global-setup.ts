import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Visual baselines are committed as base64 text (`*.png.b64`) because the
 * snapshot push path used for this repo is UTF-8 only and cannot carry
 * binary PNGs. Decode them back to PNG before the tests run so
 * toHaveScreenshot compares against the committed baselines in CI too.
 * After regenerating baselines with --update-snapshots, re-encode with
 * `node scripts/encode-screenshots.mjs`.
 */
export default async function globalSetup() {
  const root = path.join(process.cwd(), "e2e", "__screenshots__");
  const entries = await readdir(root, { recursive: true }).catch(() => []);
  for (const entry of entries) {
    if (!entry.endsWith(".png.b64")) continue;
    const encodedPath = path.join(root, entry);
    const pngPath = encodedPath.slice(0, -".b64".length);
    const encoded = await readFile(encodedPath, "utf8");
    await writeFile(pngPath, Buffer.from(encoded.replace(/\s/g, ""), "base64"));
  }
}
