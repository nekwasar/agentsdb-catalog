import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { loadNaming, compose, COMPILED_BUDGET } from "./compose.ts";

const ROOT = resolve(import.meta.dirname, "..");

const REPORTS: Array<[string, string, string]> = [
  ["software-developer", "code_interpreter", "fintech"],
  ["planner-concierge", "message_dispatcher", "travel"],
  ["curator-recommender", "vector_db", "media"],
  ["author-writer", "file_system", "legal-gov"],
  ["information-scout", "search_engine", "supply-chain"],
  ["tutor-educator", "search_engine", "edtech"],
  ["auditor-inspector", "vision_ocr", "healthcare"],
  ["visual-artist", "vision_ocr", "gaming"],
];

const naming = loadNaming();
mkdirSync(resolve(ROOT, "samples/reports"), { recursive: true });

let failures = 0;
for (const [roleId, toolId, verticalId] of REPORTS) {
  const text = compose(roleId, toolId, verticalId, naming);
  const slug = `${roleId}-${toolId}-${verticalId}`;
  writeFileSync(resolve(ROOT, `samples/reports/${slug}.md`), `# ${slug}\n\n${text}\n`);
  const fits = text.length <= COMPILED_BUDGET;
  console.log(`WROTE samples/reports/${slug}.md (${text.length} characters${fits ? "" : "; OVER BUDGET"})`);
  if (!fits) {
    failures += 1;
  }
}

if (failures === 0) {
  console.log(`Result: PASS (${REPORTS.length} reports, all within budget)`);
} else {
  console.log(`Result: FAIL (${failures} over budget)`);
  process.exitCode = 1;
}
