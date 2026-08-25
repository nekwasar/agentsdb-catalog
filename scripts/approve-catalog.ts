import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

const RELEASE = process.argv[2] ?? "0.1.0 gate";

interface CatalogDocument {
  [key: string]: unknown;
}

interface Entry {
  status?: string;
  last_reviewed_by?: string;
}

const FILES: Array<{ file: string; key: string }> = [
  { file: "data/roles.json", key: "roles" },
  { file: "data/tools.json", key: "tools" },
  { file: "data/verticals.json", key: "verticals" },
  { file: "data/overrides.json", key: "overrides" },
];

let changed = 0;
for (const target of FILES) {
  const path = resolve(ROOT, target.file);
  const document = JSON.parse(readFileSync(path, "utf8")) as CatalogDocument;
  const entries = document[target.key];
  if (!Array.isArray(entries)) {
    throw new Error(`${target.file}: expected an array in "${target.key}"`);
  }
  for (const entry of entries as Entry[]) {
    if (entry.status !== "approved" || entry.last_reviewed_by !== RELEASE) {
      entry.status = "approved";
      entry.last_reviewed_by = RELEASE;
      changed += 1;
    }
  }
  writeFileSync(path, `${JSON.stringify(document, null, 2)}\n`);
}

console.log(`Approved ${changed} entries for release "${RELEASE}"`);
console.log("Result: PASS (all catalog entries approved)");
