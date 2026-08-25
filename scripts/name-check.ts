import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(resolve(ROOT, file), "utf8")) as T;
}

interface GoldenEntry {
  tool_id: string;
  vertical_id: string;
  title: string;
}

interface OverrideEntry {
  combination: { role_id: string; tool_id: string; vertical_id: string };
  title: string;
}

interface NamingData {
  tool_templates: Record<string, Record<string, string[]>>;
  vertical_nouns: Record<string, Record<string, string[]>>;
  role_suffixes: Record<string, Record<string, string[]>>;
}

const ROLE_ID = "project-strategist";
const golden = readJson<{ expected: GoldenEntry[] }>("samples/golden-200.json");
const overrides = readJson<{ overrides: OverrideEntry[] }>("data/overrides.json");
const naming = readJson<NamingData>("naming/templates.json");
const nouns = readJson<{ vertical_nouns: NamingData["vertical_nouns"] }>("naming/vertical_nouns.json").vertical_nouns;
const suffixes = readJson<{ role_suffixes: NamingData["role_suffixes"] }>("naming/role_suffixes.json").role_suffixes;
const templates = naming.tool_templates;

const overrideMap = new Map<string, string>();
for (const entry of overrides.overrides) {
  const key = `${entry.combination.tool_id}|${entry.combination.vertical_id}`;
  overrideMap.set(key, entry.title);
}

function compose(toolId: string, verticalId: string, roleId: string): string {
  const noun = nouns[toolId]?.[verticalId]?.[0] ?? "";
  const suffix = suffixes[toolId]?.[roleId]?.[0] ?? "";
  const template = templates[toolId]?.[verticalId]?.[0] ?? "{vertical_noun} {role_suffix}";
  return template.replace("{vertical_noun}", noun).replace("{role_suffix}", suffix);
}

let rawMatches = 0;
const rawMisses: string[] = [];
let finalMatches = 0;
const finalMisses: string[] = [];

for (const entry of golden.expected) {
  const key = `${entry.tool_id}|${entry.vertical_id}`;
  const generated = compose(entry.tool_id, entry.vertical_id, ROLE_ID);
  if (generated === entry.title) {
    rawMatches += 1;
  } else {
    rawMisses.push(`${entry.tool_id} / ${entry.vertical_id}: "${generated}"`);
  }
  const effective = overrideMap.get(key) ?? generated;
  if (effective === entry.title) {
    finalMatches += 1;
  } else {
    finalMisses.push(`${entry.tool_id} / ${entry.vertical_id}: "${effective}"`);
  }
}

console.log(`RAW: ${rawMatches}/${golden.expected.length} exact (${((rawMatches / golden.expected.length) * 100).toFixed(1)}%)`);
for (const miss of rawMisses) {
  console.log(`  RAW-MISS ${miss}`);
}
console.log(`FINAL (overrides applied): ${finalMatches}/${golden.expected.length}`);
for (const miss of finalMisses) {
  console.log(`  FINAL-MISS ${miss}`);
}

const roles = Object.keys(suffixes[Object.keys(suffixes)[0] ?? ""] ?? {});
const titleMap = new Map<string, string>();
let collisions = 0;
const collisionPairs: string[] = [];
for (const toolId of Object.keys(templates)) {
  for (const verticalId of Object.keys(templates[toolId])) {
    for (const roleId of roles) {
      const title = compose(toolId, verticalId, roleId);
      const key = `${toolId}|${verticalId}|${roleId}`;
      const prior = titleMap.get(title);
      if (prior !== undefined && prior !== key) {
        collisions += 1;
        collisionPairs.push(`${title}: ${prior}, ${key}`);
      } else {
        titleMap.set(title, key);
      }
    }
  }
}
const total = Object.keys(templates).length * 20 * roles.length;
console.log(`Composed titles: ${total}; duplicate titles: ${collisions}`);
for (const pair of collisionPairs.slice(0, 10)) {
  console.log(`  DUPLICATE ${pair}`);
}

const rawPass = rawMatches / golden.expected.length >= 0.9;
const finalPass = finalMatches === golden.expected.length;
const uniquePass = collisions === 0;
if (rawPass && finalPass && uniquePass) {
  console.log("Result: PASS (naming procedure verified)");
} else {
  console.log(`Result: FAIL (raw ${rawPass ? "ok" : "wrong"}, final ${finalPass ? "ok" : "wrong"}, unique ${uniquePass ? "ok" : "wrong"})`);
  process.exitCode = 1;
}
