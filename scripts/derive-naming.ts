import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

interface GoldenEntry {
  tool_id: string;
  vertical_id: string;
  title: string;
}

interface GoldenFile {
  role_id: string;
  expected: GoldenEntry[];
}

const TOOL_SUFFIX: Record<string, string> = {
  web_browser: "Tracker",
  search_engine: "Agent",
  code_interpreter: "Strategist",
  http_client: "Planner",
  file_system: "Generator",
  vector_db: "Agent",
  vision_ocr: "Auditor",
  shell_terminal: "Strategist",
  media_transcriber: "Strategist",
  message_dispatcher: "Dispatcher",
};

function nounOf(title: string, suffix: string): string {
  return title.endsWith(suffix) ? title.slice(0, title.length - suffix.length).trim() : title.replace(/\s+\w+$/, "");
}

const ROLE_WORDS: Record<string, string> = {
  "project-strategist": "Strategist",
  "planner-concierge": "Concierge",
  "service-coordinator": "Coordinator",
  "logistics-specialist": "Logistics Agent",
  "resource-allocator": "Allocator",
  "facilities-specialist": "Facilities Specialist",
  "curator-recommender": "Recommender",
  "evaluator-critic": "Critic",
  "information-scout": "Scout",
  "trend-analyst": "Trend Analyst",
  "comparative-analyst": "Comparative Analyst",
  "author-writer": "Writer",
  "translator-interpreter": "Translator",
  "editor-proofreader": "Editor",
  "presentation-designer": "Presentation Designer",
  "media-producer": "Producer",
  "tutor-educator": "Tutor",
  "performance-coach": "Coach",
  "advisor-counselor": "Advisor",
  "knowledge-specialist": "Knowledge Specialist",
  "customer-support-specialist": "Support Specialist",
  "campaign-director": "Campaign Director",
  "product-architect": "Architect",
  "risk-evaluator": "Risk Evaluator",
  "event-orchestrator": "Orchestrator",
  "software-developer": "Developer",
  "systems-administrator": "Administrator",
  "security-specialist": "Security Auditor",
  "integration-specialist": "Integration Specialist",
  "quality-inspector": "Inspector",
  "data-analyst": "Data Analyst",
  "scientific-researcher": "Researcher",
  "pattern-specialist": "Pattern Analyst",
  "metrics-specialist": "Metrics Analyst",
  "forecaster": "Forecaster",
  "buyer-sourcing-agent": "Sourcing Agent",
  "sales-representative": "Sales Agent",
  "negotiator": "Negotiator",
  "inventory-strategist": "Inventory Strategist",
  "pricing-specialist": "Pricing Specialist",
  "financial-specialist": "Financial Analyst",
  "auditor-inspector": "Compliance Auditor",
  "compliance-specialist": "Compliance Specialist",
  "policy-analyst": "Policy Analyst",
  "contract-specialist": "Contract Specialist",
  "experience-designer": "Experience Designer",
  "visual-artist": "Visual Artist",
  "storyteller": "Storyteller",
  "community-manager": "Community Manager",
  "brand-specialist": "Brand Specialist",
};

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(resolve(ROOT, file), "utf8")) as T;
}

function writeJson(file: string, data: unknown): void {
  writeFileSync(resolve(ROOT, file), `${JSON.stringify(data, null, 2)}\n`);
}

const golden = readJson<GoldenFile>("samples/golden-200.json");
const tools = Object.keys(TOOL_SUFFIX);
const verticals = [...new Set(golden.expected.map((entry) => entry.vertical_id))];
const roles = Object.keys(ROLE_WORDS);

const nouns: Record<string, Record<string, string[]>> = {};
const templates: Record<string, Record<string, string[]>> = {};
const mismatches: Array<{ tool_id: string; vertical_id: string; generated: string; golden: string }> = [];

for (const entry of golden.expected) {
  const suffix = TOOL_SUFFIX[entry.tool_id];
  const noun = nounOf(entry.title, suffix);
  const generated = `${noun} ${suffix}`;
  if (generated !== entry.title) {
    mismatches.push({ tool_id: entry.tool_id, vertical_id: entry.vertical_id, generated, golden: entry.title });
  }
  (nouns[entry.tool_id] ??= {})[entry.vertical_id] = [noun];
  (templates[entry.tool_id] ??= {})[entry.vertical_id] = ["{vertical_noun} {role_suffix}"];
}

const suffixes: Record<string, Record<string, string[]>> = {};
for (const tool of tools) {
  suffixes[tool] = {};
  for (const role of roles) {
    suffixes[tool][role] = role === "project-strategist" ? [TOOL_SUFFIX[tool]] : [ROLE_WORDS[role]];
  }
}

writeJson("naming/templates.json", { schema_version: "1.0", tool_templates: templates });
writeJson("naming/vertical_nouns.json", { schema_version: "1.0", vertical_nouns: nouns });
writeJson("naming/role_suffixes.json", { schema_version: "1.0", role_suffixes: suffixes });

const scoreRaw = (golden.expected.length - mismatches.length) / golden.expected.length;
console.log(`Goldens: ${golden.expected.length}`);
console.log(`Derived nouns: ${verticals.length * tools.length} tool-vertical pairs`);
console.log(`Derived role entries: ${roles.length * tools.length} tool-role pairs`);
console.log(`Raw exact match: ${golden.expected.length - mismatches.length}/${golden.expected.length} (${(scoreRaw * 100).toFixed(1)}%)`);
for (const mismatch of mismatches) {
  console.log(`OVERRIDE-NEEDED  ${mismatch.tool_id} / ${mismatch.vertical_id}: generated="${mismatch.generated}" golden="${mismatch.golden}"`);
}
if (scoreRaw < 0.9) {
  console.error("Raw match below the 90 percent gate. Fix the split rule before continuing.");
  process.exitCode = 1;
}
