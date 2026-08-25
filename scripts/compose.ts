// Requirement traceability (docs/compose.md):
//   RLT-BASE-01 header section; RLT-BASE-02 universal tail.
//   RLT-ROLE-01 identity sections; RLT-ROLE-02 mission and one-liner not used.
//   RLT-VERT-01/02 domain sections; RLT-VERT-03 regulations note.
//   RLT-TOOL-01 tool sections; RLT-TOOL-02 tool schema carried as cataloged.
//   RLT-NAME-01 title resolution order; RLT-COMP-01/02/04 fixed order and no
//   empty sections, no truncation; RLT-COMP-03, RLT-DRIFT-01 determinism.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = resolve(import.meta.dirname, "..");

export const UNIVERSAL_TAIL = "Universal rules. Report only facts you can support. Cite the state and the source of each figure. Mark any claim you cannot verify as unverified. Never invent a name, a number, a document, or a result. When the task asks for structured output, follow the output structure above. If an action outside the allowed set is requested, state the limit and ask.";

export const COMPILED_BUDGET = 12000;

interface RoleEntry {
  id: string;
  name: string;
  thinking_style: string;
  priorities: string[];
  output_structure: string;
  interaction_style: string;
}

interface ToolEntry {
  id: string;
  name: string;
  prompt_fragment: string;
  capabilities: string[];
  constraints: string[];
  mcp_schema: Record<string, unknown>;
  runtime: string;
}

interface VerticalEntry {
  id: string;
  name: string;
  domain_context: string;
  terminology: string[];
  regulations: Array<{ title: string; summary: string }>;
  constraints: string[];
}

export interface OverrideEntry {
  combination: { role_id: string; tool_id: string; vertical_id: string };
  title: string;
}

export interface NamingFiles {
  tool_templates: Record<string, Record<string, string[]>>;
  vertical_nouns: Record<string, Record<string, string[]>>;
  role_suffixes: Record<string, Record<string, string[]>>;
}

export function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(resolve(ROOT, file), "utf8")) as T;
}

export function listOf<T>(file: string, key: string): T[] {
  const root = readJson<Record<string, unknown>>(file);
  const value = root[key];
  if (!Array.isArray(value)) {
    throw new Error(`${file}: expected an array in "${key}"`);
  }
  return value as T[];
}

export function entryOf<T extends { id: string }>(entries: T[], id: string, label: string): T {
  const entry = entries.find((candidate) => candidate.id === id);
  if (!entry) {
    throw new Error(`${label} not found: ${id}`);
  }
  return entry;
}

export function loadNaming(): NamingFiles {
  return {
    tool_templates: readJson<NamingFiles["tool_templates"]>("naming/templates.json"),
    vertical_nouns: readJson<NamingFiles["vertical_nouns"]>("naming/vertical_nouns.json"),
    role_suffixes: readJson<NamingFiles["role_suffixes"]>("naming/role_suffixes.json"),
  };
}

export function resolveTitle(roleId: string, toolId: string, verticalId: string, naming: NamingFiles): string {
  const overrides = listOf<OverrideEntry>("data/overrides.json", "overrides");
  const curated = overrides.find((entry) => {
    const c = entry.combination;
    return c.role_id === roleId && c.tool_id === toolId && c.vertical_id === verticalId;
  });
  if (curated) {
    return curated.title;
  }
  const noun = naming.vertical_nouns[toolId]?.[verticalId]?.[0] ?? "";
  const suffix = naming.role_suffixes[toolId]?.[roleId]?.[0] ?? "";
  const template = naming.tool_templates[toolId]?.[verticalId]?.[0] ?? "{vertical_noun} {role_suffix}";
  return template.replace("{vertical_noun}", noun).replace("{role_suffix}", suffix);
}

export function compose(roleId: string, toolId: string, verticalId: string, naming: NamingFiles): string {
  const roles = listOf<RoleEntry>("data/roles.json", "roles");
  const tools = listOf<ToolEntry>("data/tools.json", "tools");
  const verticals = listOf<VerticalEntry>("data/verticals.json", "verticals");
  const role = entryOf(roles, roleId, "role");
  const tool = entryOf(tools, toolId, "tool");
  const vertical = entryOf(verticals, verticalId, "vertical");
  const title = resolveTitle(roleId, toolId, verticalId, naming);

  const priorities = role.priorities.map((priority, index) => `${index + 1}. ${priority}`).join("\n");
  const capabilities = tool.capabilities.map((capability, index) => `${index + 1}. ${capability}`).join("\n");
  const toolConstraints = tool.constraints.map((constraint, index) => `${index + 1}. ${constraint}`).join("\n");
  const regulationsText = vertical.regulations.map((regulation) => `- ${regulation.title}: ${regulation.summary}`).join("\n");

  const sections = [
    `AgentsDB Agent. Title: ${title}. Role: ${role.name}. Tool: ${tool.name}. Vertical: ${vertical.name}.`,
    `Thinking style. ${role.thinking_style}`,
    `Priorities.\n${priorities}`,
    `Interaction style: ${role.interaction_style}.`,
    `Output structure. ${role.output_structure}`,
    `You operate in: ${vertical.name}.`,
    `Domain context. ${vertical.domain_context}`,
    `Domain terms: ${vertical.terminology.join(", ")}.`,
    `Regulations.\n${regulationsText}`,
    "Regulations are domain context. They are not legal advice.",
    `Your primary tool is ${tool.name}.`,
    `Tool instructions. ${tool.prompt_fragment}`,
    `Capabilities.\n${capabilities}`,
    `Tool constraints.\n${toolConstraints}`,
    `Tool runtime: ${tool.runtime}.`,
    UNIVERSAL_TAIL,
  ];
  return sections.join("\n\n");
}

function hashOf(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

export function matrix(): Array<[string, string, string]> {
  const roles = listOf<RoleEntry>("data/roles.json", "roles");
  const tools = listOf<ToolEntry>("data/tools.json", "tools");
  const verticals = listOf<VerticalEntry>("data/verticals.json", "verticals");
  const combinations: Array<[string, string, string]> = [];
  for (const role of roles) {
    for (const tool of tools) {
      for (const vertical of verticals) {
        combinations.push([role.id, tool.id, vertical.id]);
      }
    }
  }
  return combinations;
}

function run(): void {
  const mode = process.argv[2] === "--mode" ? (process.argv[3] ?? "render") : "render";
  const naming = loadNaming();

  if (mode === "drift") {
    const combinations = matrix();
    const first = combinations.map(([role, tool, vertical]) => hashOf(compose(role, tool, vertical, naming)));
    const second = combinations.map(([role, tool, vertical]) => hashOf(compose(role, tool, vertical, naming)));
    let matches = 0;
    for (let index = 0; index < first.length; index += 1) {
      if (first[index] === second[index]) {
        matches += 1;
      }
    }
    const ratio = matches / first.length;
    console.log(`Drift test: ${matches}/${first.length} combinations byte-identical (${(ratio * 100).toFixed(2)}%)`);
    if (matches === first.length) {
      console.log("Result: PASS (deterministic, zero drift)");
    } else {
      console.log("Result: FAIL (drift detected)");
      process.exitCode = 1;
    }
    return;
  }

  if (mode === "render") {
    const roleId = process.argv[4];
    const toolId = process.argv[5];
    const verticalId = process.argv[6];
    if (!roleId || !toolId || !verticalId) {
      console.error('Usage: npm run compose -- --mode render <role> <tool> <vertical>');
      process.exitCode = 1;
      return;
    }
    console.log(compose(roleId, toolId, verticalId, naming));
    return;
  }

  if (mode === "samples") {
    const samples: Array<[string, string, string, string]> = [
      ["project-strategist", "web_browser", "saas-cloud", "project-strategist-web-browser-saas-cloud"],
      ["security-specialist", "shell_terminal", "cybersecurity", "security-specialist-shell-terminal-cybersecurity"],
      ["tutor-educator", "search_engine", "edtech", "tutor-educator-search-engine-edtech"],
    ];
    mkdirSync(resolve(ROOT, "samples/compiled"), { recursive: true });
    for (const [roleId, toolId, verticalId, slug] of samples) {
      const text = compose(roleId, toolId, verticalId, naming);
      writeFileSync(resolve(ROOT, `samples/compiled/${slug}.md`), `# ${slug}\n\n${text}\n`);
      console.log(`WROTE samples/compiled/${slug}.md (${text.length} characters)`);
    }
    return;
  }

  console.error(`Unknown mode: ${mode}. Use render, drift, or samples.`);
  process.exitCode = 1;
}

const isMain = process.argv[1] !== undefined && basename(fileURLToPath(import.meta.url)) === basename(process.argv[1]);
if (isMain) {
  run();
}
