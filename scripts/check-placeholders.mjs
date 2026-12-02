#!/usr/bin/env node
/**
 * Placeholder check (PROJECT_BRIEF §0.3, §17).
 *
 * Scans translations, site config and the rendered build output for
 * [TBD, [STAT, [CLIENT and PLACEHOLDER markers.
 * - APP_ENV=production → exits 1 if any are found (fails the production build).
 * - Otherwise → prints a report and exits 0.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const ROOT = process.cwd();
const MARKERS = /\[TBD|\[STAT|\[CLIENT|PLACEHOLDER/g;
const TARGETS = [
  { dir: "messages", exts: [".json"] },
  { dir: "src/config", exts: [".ts", ".tsx", ".json"] },
  // Rendered pages: catches placeholders coming from any source, incl. <PlaceholderImage>.
  { dir: ".next/server/app", exts: [".html", ".rsc", ".body"] },
];
const strict = process.env.APP_ENV === "production";

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

const findings = [];
for (const { dir, exts } of TARGETS) {
  const abs = join(ROOT, dir);
  if (!(await stat(abs).catch(() => null))) continue;
  for await (const file of walk(abs)) {
    if (!exts.includes(extname(file))) continue;
    const lines = (await readFile(file, "utf8")).split("\n");
    lines.forEach((line, i) => {
      const matches = line.match(MARKERS);
      if (matches) findings.push(`${relative(ROOT, file)}:${i + 1}  ${[...new Set(matches)].join(", ")}`);
    });
  }
}

if (findings.length === 0) {
  console.log("✓ Placeholder check: no placeholders found.");
  process.exit(0);
}

const header = `Placeholder check: ${findings.length} placeholder(s) found`;
const list = findings.slice(0, 50).join("\n  ");
const more = findings.length > 50 ? `\n  … and ${findings.length - 50} more` : "";

if (strict) {
  console.error(`✗ ${header}. Production build blocked.\n  ${list}${more}`);
  process.exit(1);
}
console.warn(`⚠ ${header} (allowed outside APP_ENV=production).\n  ${list}${more}`);
