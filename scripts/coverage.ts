// Requirement traceability (docs/compose.md):
//   RLT-NAME-02 uniqueness of generated titles; RLT-COMP-04 compiled budget.
import { listOf, loadNaming, compose, matrix, COMPILED_BUDGET } from "./compose.ts";

interface HasId {
  id: string;
}

const roles = listOf<HasId>("data/roles.json", "roles");
const tools = listOf<HasId>("data/tools.json", "tools");
const verticals = listOf<HasId>("data/verticals.json", "verticals");

const naming = loadNaming();
const combinations = matrix();

let overBudget = 0;
let longest = 0;
let longestCombo = "";
const titleMap = new Map<string, string>();
let duplicates = 0;

for (const [roleId, toolId, verticalId] of combinations) {
  const text = compose(roleId, toolId, verticalId, naming);
  if (text.length > COMPILED_BUDGET) {
    overBudget += 1;
  }
  if (text.length > longest) {
    longest = text.length;
    longestCombo = `${roleId}/${toolId}/${verticalId}`;
  }
  const title = text.split("\n")[0] ?? "";
  const key = `${roleId}|${toolId}|${verticalId}`;
  const prior = titleMap.get(title);
  if (prior !== undefined && prior !== key) {
    duplicates += 1;
  } else {
    titleMap.set(title, key);
  }
}

const expected = roles.length * tools.length * verticals.length;
console.log(`Coverage: ${combinations.length} of ${expected} combinations`);
console.log(`Roles ${roles.length} x Tools ${tools.length} x Verticals ${verticals.length}`);
console.log(`Longest compiled prompt: ${longest} characters (${longestCombo}); budget ${COMPILED_BUDGET}`);
console.log(`Over budget: ${overBudget}`);
console.log(`Duplicate composed titles: ${duplicates}`);

const pass = combinations.length === expected && overBudget === 0 && duplicates === 0;
console.log(`Result: ${pass ? "PASS" : "FAIL"} (full combination space covered)`);
if (!pass) {
  process.exitCode = 1;
}
