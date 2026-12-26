#!/usr/bin/env node
/**
 * Build the shadcn-compatible PixoUI registry.
 *
 * Reads registry/registry.json (the catalog: repo-relative source paths,
 * consumer `target` paths, npm `dependencies`, internal
 * `registryDependencies`) and emits one registry-item JSON per item into
 * apps/docs/public/r/<name>.json with the source content embedded, plus an
 * r/registry.json catalog index (no embedded content).
 *
 * Import layout: installed files mirror the source layout
 * (components/pixoui/<name>.tsx, components/pixoui/lib/cn.ts), so the
 * relative imports in the sources (`./lib/cn`, `./button`, ...) resolve
 * unchanged in a consumer app. No import rewriting is done; instead this
 * script validates that every relative import resolves to a file provided
 * by the item itself or by one of its direct registryDependencies, and
 * fails the build otherwise. See registry/README.md.
 *
 * registryDependencies are bare item names in the catalog; the generated
 * JSON namespaces them as "@pixoui/<name>" because the shadcn CLI resolves
 * bare names against the default shadcn registry, not the registry the
 * parent item came from (verified against shadcn CLI 4.24.1).
 *
 * Plain Node, no dependencies. Exit code is non-zero on any validation
 * error, with every problem listed.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = join(repoRoot, "registry", "registry.json");
const outDir = join(repoRoot, "apps", "docs", "public", "r");

/** Packages a consumer app is assumed to already have. */
const PEER_PACKAGES = new Set(["react", "react-dom"]);
const RESOLVE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js", ".css", ".json"];

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

/** Extract import/export/dynamic-import specifiers from TS/TSX/JS source. */
function importSpecifiers(source) {
  const specifiers = [];
  const patterns = [
    /(?:^|\n)\s*(?:import|export)\s+(?:[^"']*?\sfrom\s*)?["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      specifiers.push(match[1]);
    }
  }
  return specifiers;
}

/**
 * JSON.stringify with 2-space indent, except short arrays of primitives
 * stay on one line (matching Biome's JSON formatter, so the generated
 * files pass `biome check` without a format step).
 */
function serialize(value, indent = 0, prefixLength = 0) {
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    if (value.every((entry) => entry === null || typeof entry !== "object")) {
      const inline = `[${value.map((entry) => JSON.stringify(entry)).join(", ")}]`;
      if (indent + prefixLength + inline.length + 1 <= 80) return inline;
    }
    const pad = " ".repeat(indent + 2);
    const entries = value.map((entry) => pad + serialize(entry, indent + 2));
    return `[\n${entries.join(",\n")}\n${" ".repeat(indent)}]`;
  }
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    const pad = " ".repeat(indent + 2);
    const entries = keys.map((key) => {
      const prefix = `${JSON.stringify(key)}: `;
      return pad + prefix + serialize(value[key], indent + 2, prefix.length);
    });
    return `{\n${entries.join(",\n")}\n${" ".repeat(indent)}}`;
  }
  return JSON.stringify(value);
}

/** npm package name for a bare specifier ("@scope/pkg/sub" -> "@scope/pkg"). */
function packageName(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function main() {
  if (!existsSync(catalogPath)) {
    console.error(`registry build failed: catalog not found at ${catalogPath}`);
    process.exit(1);
  }

  let catalog;
  try {
    catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
  } catch (error) {
    console.error(
      `registry build failed: registry/registry.json is not valid JSON: ${error.message}`,
    );
    process.exit(1);
  }

  const items = catalog.items;
  if (!Array.isArray(items) || items.length === 0) {
    console.error(
      "registry build failed: registry/registry.json has no items array",
    );
    process.exit(1);
  }

  // ---- Catalog shape -----------------------------------------------------
  const byName = new Map();
  for (const item of items) {
    if (!item.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.name)) {
      fail(`item with invalid name: ${JSON.stringify(item.name)}`);
      continue;
    }
    if (byName.has(item.name)) fail(`duplicate item name: ${item.name}`);
    byName.set(item.name, item);
    if (!item.type?.startsWith("registry:"))
      fail(`${item.name}: type must start with "registry:"`);
    if (!item.title) fail(`${item.name}: missing title`);
    if (!item.description) fail(`${item.name}: missing description`);
    if (!Array.isArray(item.files) || item.files.length === 0) {
      fail(`${item.name}: files must be a non-empty array`);
    }
    for (const field of ["dependencies", "registryDependencies"]) {
      if (item[field] !== undefined && !Array.isArray(item[field])) {
        fail(`${item.name}: ${field} must be an array`);
      }
    }
  }

  // ---- Files: existence, targets, duplicates -----------------------------
  const targetOwner = new Map(); // consumer target -> item name
  const fileContents = new Map(); // item name -> Map(target -> content)
  for (const item of items) {
    const contents = new Map();
    fileContents.set(item.name, contents);
    for (const file of item.files ?? []) {
      if (!file.path || !file.target || !file.type?.startsWith("registry:")) {
        fail(
          `${item.name}: every file needs path, target and a registry: type`,
        );
        continue;
      }
      if (
        posix.isAbsolute(file.target) ||
        file.target.split("/").includes("..")
      ) {
        fail(
          `${item.name}: target must be a relative path inside the app: ${file.target}`,
        );
      }
      const owner = targetOwner.get(file.target);
      if (owner && owner !== item.name) {
        fail(
          `target ${file.target} is claimed by both ${owner} and ${item.name}`,
        );
      }
      targetOwner.set(file.target, item.name);

      const sourcePath = join(repoRoot, file.path);
      if (!existsSync(sourcePath)) {
        fail(`${item.name}: source file does not exist: ${file.path}`);
        continue;
      }
      contents.set(file.target, readFileSync(sourcePath, "utf8"));
    }
  }

  // The foundation stylesheet keeps its documented consumer path.
  const foundation = byName.get("foundation");
  if (!foundation) {
    fail("catalog has no foundation item");
  } else if (
    !foundation.files?.some(
      (file) => file.target === "styles/pixoui-foundation.css",
    )
  ) {
    fail("foundation: must install styles/pixoui-foundation.css");
  }

  // ---- Dependency + import validation ------------------------------------
  for (const item of items) {
    const registryDeps = item.registryDependencies ?? [];
    const npmDeps = item.dependencies ?? [];

    for (const dep of registryDeps) {
      if (!byName.has(dep)) {
        fail(
          `${item.name}: registryDependency "${dep}" is not an item in this registry`,
        );
      }
      if (dep === item.name) fail(`${item.name}: registryDependency on itself`);
    }

    // Consumer targets this item can import from: its own files plus the
    // files of its direct registryDependencies.
    const providedTargets = new Set(fileContents.get(item.name)?.keys() ?? []);
    for (const dep of registryDeps) {
      for (const target of fileContents.get(dep)?.keys() ?? [])
        providedTargets.add(target);
    }

    const usedNpmDeps = new Set();
    const usedRegistryDeps = new Set();

    for (const file of item.files ?? []) {
      const content = fileContents.get(item.name)?.get(file.target);
      if (content === undefined) continue;
      if (!/\.(tsx?|jsx?|mjs)$/.test(file.path)) continue;

      for (const specifier of importSpecifiers(content)) {
        if (specifier.startsWith("./") || specifier.startsWith("../")) {
          const base = posix.normalize(
            posix.join(posix.dirname(file.target), specifier),
          );
          const candidates = [
            base,
            ...RESOLVE_EXTENSIONS.map((ext) => base + ext),
          ];
          const resolved = candidates.find((candidate) =>
            providedTargets.has(candidate),
          );
          if (!resolved) {
            const knownOwner = candidates
              .map((candidate) => targetOwner.get(candidate))
              .find(Boolean);
            fail(
              `${item.name} (${file.target}): relative import "${specifier}" does not resolve ` +
                `in the installed layout` +
                (knownOwner
                  ? ` — add "${knownOwner}" to its registryDependencies`
                  : " — no registry item provides that file"),
            );
          } else {
            const owner = targetOwner.get(resolved);
            if (owner && owner !== item.name) usedRegistryDeps.add(owner);
          }
        } else if (specifier.startsWith("@/") || specifier.startsWith("~/")) {
          fail(
            `${item.name} (${file.target}): alias import "${specifier}" cannot ship in the ` +
              "registry; use a relative import so the installed layout resolves it",
          );
        } else {
          const pkg = packageName(specifier);
          if (PEER_PACKAGES.has(pkg)) continue;
          if (npmDeps.includes(pkg)) {
            usedNpmDeps.add(pkg);
          } else {
            fail(
              `${item.name} (${file.target}): imports "${pkg}" but it is not in dependencies`,
            );
          }
        }
      }
    }

    for (const dep of npmDeps) {
      // clsx/tailwind-merge ride along with the cn helper; items list them
      // so the consumer install is explicit even though utils declares them.
      if (!usedNpmDeps.has(dep) && dep !== "clsx" && dep !== "tailwind-merge") {
        warn(`${item.name}: dependency "${dep}" is not imported directly`);
      }
    }
    for (const dep of registryDeps) {
      // foundation is CSS, never imported from TS; it is always intentional.
      if (!usedRegistryDeps.has(dep) && dep !== "foundation") {
        warn(
          `${item.name}: registryDependency "${dep}" is not imported directly`,
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error(`registry build failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  // ---- Emit ---------------------------------------------------------------
  if (!outDir.endsWith(join("apps", "docs", "public", "r"))) {
    console.error(
      `registry build failed: refusing to clean unexpected output dir ${outDir}`,
    );
    process.exit(1);
  }
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const namespace = `@${catalog.name}`;
  const namespacedDeps = (item) =>
    item.registryDependencies?.length
      ? {
          registryDependencies: item.registryDependencies.map(
            (dep) => `${namespace}/${dep}`,
          ),
        }
      : {};

  let fileCount = 0;
  const indexItems = [];
  for (const item of items) {
    const files = item.files.map((file) => {
      fileCount += 1;
      return {
        path: file.target,
        type: file.type,
        target: file.target,
        content: fileContents.get(item.name).get(file.target),
      };
    });

    const registryItem = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      ...(item.dependencies?.length ? { dependencies: item.dependencies } : {}),
      ...namespacedDeps(item),
      files,
    };

    const serialized = `${serialize(registryItem)}\n`;
    JSON.parse(serialized); // round-trip guard: never emit invalid JSON
    writeFileSync(join(outDir, `${item.name}.json`), serialized);

    indexItems.push({
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      ...(item.dependencies?.length ? { dependencies: item.dependencies } : {}),
      ...namespacedDeps(item),
      files: files.map(({ path, type, target }) => ({ path, type, target })),
    });
  }

  const index = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: catalog.name,
    homepage: catalog.homepage,
    items: indexItems,
  };
  writeFileSync(join(outDir, "registry.json"), `${serialize(index)}\n`);

  for (const warning of warnings) console.warn(`warning: ${warning}`);
  console.log(
    `registry build ok: ${items.length} items, ${fileCount} files embedded, ` +
      `${items.length} item JSON + registry.json index -> apps/docs/public/r/`,
  );
}

main();
