import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");
const EXCLUDED = [".git", "node_modules"];

const PROHIBITED = [
  "best-in-class",
  "cutting-edge",
  "game-changing",
  "ground-breaking",
  "next-generation",
  "next-gen",
  "revolutionary",
  "seamless",
  "state-of-the-art",
  "supercharg",
  "top-tier",
  "world-class",
  "hyper-specialized",
  "secret sauce",
  "magic",
  "hands",
  "lanes",
  "slices",
  "instantly",
  "effortless",
  "frictionless",
  "one-stop-shop",
  "powerful",
  "leverage",
  "unleash",
  "unlock",
  "empower",
  "disrupt",
  "paradigm",
  "synergy",
];

const SENTENCE_LIMIT = 20;

const PROSE_FIELDS: Array<{ file: string; text: string[]; arrays: Array<{ key: string; check: boolean }>; nested: Array<{ key: string; sub: string }> }> = [
  {
    file: "data/roles.json",
    text: ["one_liner", "mission", "thinking_style", "output_structure"],
    arrays: [{ key: "priorities", check: true }],
    nested: [],
  },
  {
    file: "data/tools.json",
    text: ["one_liner", "prompt_fragment"],
    arrays: [{ key: "capabilities", check: true }, { key: "constraints", check: true }],
    nested: [{ key: "mcp_schema", sub: "description" }],
  },
  {
    file: "data/verticals.json",
    text: ["domain_context"],
    arrays: [{ key: "constraints", check: true }, { key: "examples", check: true }, { key: "terminology", check: false }],
    nested: [{ key: "regulations", sub: "summary" }],
  },
];

const GLOSSARY_REQUIRED = [
  "agent",
  "agent configuration",
  "role",
  "tool",
  "vertical",
  "identifier",
  "schema",
  "status",
  "review",
  "milestone",
  "decision record",
  "glossary",
  "catalog",
  "entry",
  "field",
  "prohibited term",
  "universal tail",
  "compiled agent",
  "drift test",
];

const ALLOWED_CAPS = ["MUST", "SHOULD", "MAY", "NOT", "BEFORE", "ALL", "RLT", "PASS", "FAIL", "WARN", "CHK", "MCP", "LLM", "ADR", "ISO", "RFC", "JSON", "HTML", "README", "AGENTS", "AI", "AJV", "URL", "DB", "CONTRIBUTING", "CHANGELOG"];

interface CheckResult {
  id: string;
  name: string;
  pass: boolean;
  detail: string[];
}

const results: CheckResult[] = [];

function report(id: string, name: string, pass: boolean, detail: string[] = []): void {
  results.push({ id, name, pass, detail });
}

function textFiles(): string[] {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      if (EXCLUDED.includes(item.name)) {
        continue;
      }
      if (item.name === "style-guide.md" || item.name === "state" || item.name === "fixtures") {
        continue;
      }
      const abs = join(dir, item.name);
      if (item.isDirectory()) {
        walk(abs);
      } else if (item.name.endsWith(".md") || item.name.endsWith(".json")) {
        files.push(abs);
      }
    }
  };
  walk(ROOT);
  return files.sort();
}

function checkLanguage(): void {
  const violations: string[] = [];
  for (const file of textFiles()) {
    const lower = readFileSync(file, "utf8").toLowerCase();
    for (const term of PROHIBITED) {
      if (term === "magic") {
        if (/(^|[^a-z])magic([^a-z]|$)/.test(lower)) {
          violations.push(`${term} in ${file}.replace(ROOT + "/", "")}`);
        }
      } else if (lower.includes(term)) {
        violations.push(`${term} in ${file.replace(ROOT + "/", "")}`);
      }
    }
  }
  report("CHK-LANG", "prohibited-term scan", violations.length === 0, violations.slice(0, 20));
}

function sentencesOver(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(".")) {
    const sentence = raw.trim();
    if (sentence.split(/\s+/).filter(Boolean).length > SENTENCE_LIMIT) {
      out.push(sentence.slice(0, 90));
    }
  }
  return out;
}

function checkSentences(): void {
  const violations: string[] = [];
  for (const target of PROSE_FIELDS) {
    const data = readFileSync(resolve(ROOT, target.file), "utf8");
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(data) as Record<string, unknown>;
    } catch {
      violations.push(`${target.file}: unparsable`);
      continue;
    }
    const rows = (parsed[Object.keys(parsed).find((key) => Array.isArray(parsed[key])) ?? ""] ?? []) as Array<Record<string, unknown>>;
    for (const row of rows) {
      for (const field of target.text) {
        const value = row[field];
        if (typeof value === "string") {
          for (const sentence of sentencesOver(value)) {
            violations.push(`${target.file} / ${field}: ${sentence}`);
          }
        }
      }
      for (const arr of target.arrays) {
        const value = row[arr.key];
        if (Array.isArray(value) && arr.check) {
          for (const item of value as string[]) {
            if (typeof item === "string") {
              for (const sentence of sentencesOver(item)) {
                violations.push(`${target.file} / ${arr.key}: ${sentence}`);
              }
            }
          }
        }
      }
      for (const nest of target.nested) {
        const value = row[nest.key];
        if (Array.isArray(value)) {
          for (const item of value as Array<Record<string, unknown>>) {
            const sub = item[nest.sub];
            if (typeof sub === "string") {
              for (const sentence of sentencesOver(sub)) {
                violations.push(`${target.file} / ${nest.key}.${nest.sub}: ${sentence}`);
              }
            }
          }
        }
      }
    }
  }
  const markdownFiles = textFiles().filter((file) => file.endsWith(".md") && !file.includes("/compiled/") && !file.includes("/reports/"));
  for (const file of markdownFiles) {
    const lines = readFileSync(file, "utf8").split("\n");
    let inFence = false;
    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        inFence = !inFence;
        continue;
      }
      if (inFence || line.startsWith("|") || line.trim() === "" || line.trim().startsWith("Domain terms:")) {
        continue;
      }
      for (const sentence of sentencesOver(line)) {
        violations.push(`${file.replace(ROOT + "/", "")}: ${sentence}`);
      }
    }
  }
  report("CHK-SENT", "sentence-length audit", violations.length === 0, violations.slice(0, 20));
}

function checkGlossary(): void {
  const glossary = readFileSync(resolve(ROOT, "docs/glossary.md"), "utf8");
  const terms: string[] = [];
  for (const line of glossary.split("\n")) {
    const match = line.match(/^\|\s*([A-Za-z][A-Za-z /-]*)\s*\|/);
    if (match && match[1]) {
      terms.push(match[1].trim().toLowerCase());
    }
  }
  const seen = new Set(terms);
  const duplicates: string[] = [];
  const uniqueTerms = new Set<string>();
  for (const term of terms) {
    if (uniqueTerms.has(term)) {
      duplicates.push(term);
    }
    uniqueTerms.add(term);
  }
  const missing = GLOSSARY_REQUIRED.filter((term) => !seen.has(term));
  const caps: string[] = [];
  for (const file of markdownOnly(textFiles())) {
    const content = readFileSync(file, "utf8");
    for (const line of content.split("\n").filter((line) => !line.startsWith("|"))) {
      for (const match of line.matchAll(/(?:^|[\s(,;])([A-Z]{2,})(?=[\s).,;:]|$)/g)) {
        const word = match[1];
        if (word !== undefined && !ALLOWED_CAPS.includes(word) && !seen.has(word.toLowerCase())) {
          caps.push(`${word} in ${file.replace(ROOT + "/", "")}`);
        }
      }
    }
  }
  report(
    "CHK-GLOSS",
    "glossary compliance",
    duplicates.length === 0 && missing.length === 0,
    [
      ...duplicates.map((term) => `duplicate term: ${term}`),
      ...missing.map((term) => `missing glossary term: ${term}`),
      ...caps.slice(0, 15).map((entry) => `undefined abbreviation: ${entry}`),
    ],
  );
}

function markdownOnly(files: string[]): string[] {
  return files.filter((file) => file.endsWith(".md") && !file.endsWith("style-guide.md") && !file.includes("/compiled/") && !file.includes("/reports/"));
}

function checkRlt(): void {
  const compose = readFileSync(resolve(ROOT, "docs/compose.md"), "utf8");
  const defined = new Set<string>();
  for (const match of compose.match(/RLT-[A-Z]+-\d+/g) ?? []) {
    defined.add(match);
  }
  const scriptFiles: string[] = [];
  const walk = (dir: string): void => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      if (EXCLUDED.includes(item.name)) {
        continue;
      }
      const abs = join(dir, item.name);
      if (item.isDirectory()) {
        walk(abs);
      } else if (item.name.endsWith(".ts")) {
        scriptFiles.push(abs);
      }
    }
  };
  walk(resolve(ROOT, "scripts"));
  const code = scriptFiles.map((file) => readFileSync(file, "utf8")).join("\n");
  const missingImplementation: string[] = [];
  for (const id of [...defined].sort()) {
    if (!code.includes(id) && compose.match(new RegExp(`\\b${id}\\b`)) === null) {
      missingImplementation.push(id);
    }
  }
  report("CHK-RLT", "requirement traceability", defined.size >= 16 && missingImplementation.length === 0, [
    `requirements defined: ${defined.size}`,
    ...missingImplementation.map((id) => `no implementation mention: ${id}`),
  ]);
}

function runCmd(id: string, name: string, command: string[], cwd?: string): void {
  const result = spawnSync(command[0], command.slice(1), { cwd: cwd ?? ROOT, encoding: "utf8" });
  const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
  const summary = output.split("\n").filter((line) => line.includes("Result")).slice(-3);
  report(id, name, result.status === 0, summary.length > 0 ? summary : output.trim().split("\n").slice(-4));
}

function main(): void {
  checkLanguage();
  checkSentences();
  checkGlossary();
  checkRlt();

  runCmd("CHK-SCHEMA", "catalog validation", ["npx", "tsx", "scripts/validate.ts"]);
  runCmd("CHK-FIXTURES", "fixture suite", ["npx", "tsx", "scripts/validate.ts", "--mode", "fixtures"]);
  runCmd("CHK-NAME", "naming verification", ["npx", "tsx", "scripts/name-check.ts"]);
  runCmd("CHK-COVERAGE", "combination coverage", ["npx", "tsx", "scripts/coverage.ts"]);
  runCmd("CHK-DRIFT", "determinism drift test", ["npm", "run", "compose:drift"]);
  runCmd("CHK-REPORTS", "sample report generation", ["npx", "tsx", "scripts/sample-report.ts"]);
  runCmd("CHK-DIFF", "snapshot comparison", ["npx", "tsx", "scripts/diff.ts"]);
  runCmd("CHK-TSC", "type checking", ["npx", "tsc", "--noEmit"]);

  console.log("== AgentsDB catalog check ==");
  let failed = 0;
  for (const result of results) {
    console.log(`[${result.pass ? "PASS" : "FAIL"}] ${result.id}  ${result.name}`);
    for (const line of result.detail) {
      console.log(`       ${line}`);
    }
    if (!result.pass) {
      failed += 1;
    }
  }
  console.log(`Result: ${failed === 0 ? "PASS" : "FAIL"} (${results.length - failed}/${results.length} checks passed)`);
  if (!existsSync(resolve(ROOT, "samples/state/snapshot.json"))) {
    console.log("Note: snapshot missing; run: npm run diff:snapshot");
  }
  process.exitCode = failed === 0 ? 0 : 1;
}

main();
