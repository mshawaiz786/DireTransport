#!/usr/bin/env node
/**
 * Translation completeness check (PROJECT_BRIEF §17).
 * Every locale file in /messages must have exactly the same keys as en.json
 * (the source language for keys). Exits 1 on any missing or extra key.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const DIR = join(process.cwd(), "messages");
const SOURCE = "en.json";

const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === "object" ? flatten(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

const load = async (file) => new Set(flatten(JSON.parse(await readFile(join(DIR, file), "utf8"))));

const source = await load(SOURCE);
const files = (await readdir(DIR)).filter((f) => f.endsWith(".json") && f !== SOURCE);

let failed = false;
for (const file of files) {
  const keys = await load(file);
  const missing = [...source].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !source.has(k));
  if (missing.length || extra.length) {
    failed = true;
    console.error(`✗ ${file}`);
    missing.forEach((k) => console.error(`    missing: ${k}`));
    extra.forEach((k) => console.error(`    extra:   ${k}`));
  }
}

if (failed) process.exit(1);
console.log(`✓ Translations complete: ${files.length + 1} locales, ${source.size} keys each.`);
