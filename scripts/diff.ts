import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";

const ROOT = resolve(import.meta.dirname, "..");

const TRACKED = ["data", "docs", "naming", "schemas", "README.md", "CHANGELOG.md", "AGENTS.md", "samples/golden-200.json"];
const EXCLUDED = [".git", "node_modules", "state", "compiled", "reports", "fixtures"];

interface SnapshotFile {
  [path: string]: string;
}

function walk(relative: string, files: string[]): void {
  const abs = resolve(ROOT, relative);
  if (!existsSync(abs)) {
    return;
  }
  if (statSync(abs).isFile()) {
    files.push(relative);
    return;
  }
  for (const item of readdirSync(abs, { withFileTypes: true })) {
    if (EXCLUDED.includes(item.name)) {
      continue;
    }
    walk(join(relative, item.name), files);
  }
}

function trackedFiles(): string[] {
  const files: string[] = [];
  for (const entry of TRACKED) {
    walk(entry, files);
  }
  return files.sort();
}

function snapshot(): SnapshotFile {
  const result: SnapshotFile = {};
  for (const file of trackedFiles()) {
    result[file] = createHash("sha256").update(readFileSync(resolve(ROOT, file))).digest("hex").slice(0, 16);
  }
  return result;
}

const mode = process.argv[2] === "--mode" ? (process.argv[3] ?? "check") : "check";
const stateDir = resolve(ROOT, "samples/state");
const snapshotPath = join(stateDir, "snapshot.json");

if (mode === "snapshot") {
  mkdirSync(stateDir, { recursive: true });
  writeFileSync(snapshotPath, `${JSON.stringify(snapshot(), null, 2)}\n`);
  const count = Object.keys(snapshot()).length;
  console.log(`Snapshot written: ${count} files`);
  process.exitCode = 0;
} else {
  if (!existsSync(snapshotPath)) {
    console.log("Snapshot missing. Run: npm run diff -- --mode snapshot");
    process.exitCode = 1;
  } else {
    const current = snapshot();
    const stored = JSON.parse(readFileSync(snapshotPath, "utf8")) as SnapshotFile;
    const changed: string[] = [];
    const added: string[] = [];
    const removed: string[] = [];
    for (const [path, digest] of Object.entries(current)) {
      if (stored[path] === undefined) {
        added.push(path);
      } else if (stored[path] !== digest) {
        changed.push(path);
      }
    }
    for (const path of Object.keys(stored)) {
      if (current[path] === undefined) {
        removed.push(path);
      }
    }
    for (const path of [...changed, ...added, ...removed]) {
      const label = changed.includes(path) ? "MODIFIED" : added.includes(path) ? "ADDED" : "REMOVED";
      console.log(`${label}  ${path}`);
    }
    const pass = changed.length === 0 && added.length === 0 && removed.length === 0;
    console.log(`Diff: ${changed.length} modified, ${added.length} added, ${removed.length} removed`);
    console.log(`Result: ${pass ? "PASS" : "FAIL"} (snapshot matches)`);
    if (!pass) {
      process.exitCode = 1;
    }
  }
}
