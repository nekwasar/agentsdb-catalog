import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const ROOT = resolve(import.meta.dirname, "..");

const SCHEMAS: ReadonlyArray<{ key: string; file: string; id: string }> = [
  { key: "common", file: "schemas/common.json", id: "https://agentsdb.co/schemas/common.json" },
  { key: "roles", file: "schemas/roles.schema.json", id: "https://agentsdb.co/schemas/roles.schema.json" },
  { key: "tools", file: "schemas/tools.schema.json", id: "https://agentsdb.co/schemas/tools.schema.json" },
  { key: "verticals", file: "schemas/verticals.schema.json", id: "https://agentsdb.co/schemas/verticals.schema.json" },
  { key: "naming", file: "schemas/naming.schema.json", id: "https://agentsdb.co/schemas/naming.schema.json" },
  { key: "overrides", file: "schemas/overrides.schema.json", id: "https://agentsdb.co/schemas/overrides.schema.json" },
];

const TARGETS: ReadonlyArray<{ path: string; schemaKey: string; cross: string | null }> = [
  { path: "data/roles.json", schemaKey: "roles", cross: "roles" },
  { path: "data/tools.json", schemaKey: "tools", cross: "tools" },
  { path: "data/verticals.json", schemaKey: "verticals", cross: "verticals" },
  { path: "naming/templates.json", schemaKey: "naming", cross: null },
  { path: "naming/vertical_nouns.json", schemaKey: "naming", cross: null },
  { path: "naming/role_suffixes.json", schemaKey: "naming", cross: null },
  { path: "data/overrides.json", schemaKey: "overrides", cross: "overrides" },
  { path: "samples/golden-200.json", schemaKey: "goldenSet", cross: "golden" },
];

type Problem = { path: string; message: string };

function readJson(filePath: string): unknown {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("expected a JSON object");
  }
  return value as Record<string, unknown>;
}

function buildAjv(): Ajv2020 {
  const ajv = new Ajv2020({ allErrors: true });
  addFormats(ajv);
  for (const schema of SCHEMAS) {
    const document = readJson(resolve(ROOT, schema.file));
    ajv.addSchema(document, schema.id);
  }
  return ajv;
}

function validateDocument(ajv: Ajv2020, schemaId: string, data: unknown): Problem[] {
  const validator = ajv.getSchema(schemaId);
  if (!validator) {
    return [{ path: "(schema)", message: `schema not found: ${schemaId}` }];
  }
  const valid = validator(data);
  if (valid) {
    return [];
  }
  return (validator.errors ?? [])
    .map((error) => ({ path: error.instancePath || "(root)", message: error.message ?? "invalid" }))
    .sort((a, b) => (a.path + a.message).localeCompare(b.path + b.message));
}

function idsOf(entries: unknown[], key: string): string[] {
  return entries.flatMap((entry) => {
    const id = asRecord(entry)[key];
    return typeof id === "string" ? [id] : [];
  });
}

function duplicatesOf(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  }
  return [...duplicates].sort();
}

function checkCross(targetPath: string, kind: string, data: unknown, catalogs: {
  roleIds: Set<string>;
  toolIds: Set<string>;
  verticalIds: Set<string>;
}, notes: string[]): Problem[] {
  const problems: Problem[] = [];
  const root = asRecord(data);
  const entries = Array.isArray(root[kind]) ? (root[kind] as unknown[]) : [];

  const kindIds = idsOf(entries, "id");
  for (const id of duplicatesOf(kindIds)) {
    problems.push({ path: `/`, message: `duplicate ${kind} id: ${id}` });
  }

  const listPath = kind === "expected" ? "expected" : kind;
  if (kind === "roles") {
    if (catalogs.toolIds.size === 0) {
      notes.push(`${targetPath}: cross-reference check for tool_affinity skipped (data/tools.json not loaded)`);
    } else {
      for (const entry of entries) {
        const affinity = asRecord(entry)["tool_affinity"];
        if (Array.isArray(affinity)) {
          for (const toolId of affinity) {
            if (typeof toolId === "string" && !catalogs.toolIds.has(toolId)) {
              problems.push({ path: `/${listPath}/${entries.indexOf(entry)}/tool_affinity`, message: `unknown tool id: ${toolId}` });
            }
          }
        }
      }
    }
  }

  if (kind === "overrides") {
    if (catalogs.roleIds.size === 0 || catalogs.toolIds.size === 0 || catalogs.verticalIds.size === 0) {
      notes.push(`${targetPath}: cross-reference check for combination ids skipped (catalog data not loaded)`);
    } else {
      const seenCombinations = new Set<string>();
      for (const entry of entries) {
        const combination = asRecord(entry)["combination"];
        if (combination === null || typeof combination !== "object" || Array.isArray(combination)) continue;
        const combo = asRecord(combination);
        const roleId = combo["role_id"];
        const toolId = combo["tool_id"];
        const verticalId = combo["vertical_id"];
        if (!catalogs.roleIds.has(roleId as string)) {
          problems.push({ path: `/${listPath}/${entries.indexOf(entry)}/combination/role_id`, message: `unknown role id: ${String(roleId)}` });
        }
        if (!catalogs.toolIds.has(toolId as string)) {
          problems.push({ path: `/${listPath}/${entries.indexOf(entry)}/combination/tool_id`, message: `unknown tool id: ${String(toolId)}` });
        }
        if (!catalogs.verticalIds.has(verticalId as string)) {
          problems.push({ path: `/${listPath}/${entries.indexOf(entry)}/combination/vertical_id`, message: `unknown vertical id: ${String(verticalId)}` });
        }
        const combinationKey = `${String(roleId)}|${String(toolId)}|${String(verticalId)}`;
        if (seenCombinations.has(combinationKey)) {
          problems.push({ path: `/${listPath}/${entries.indexOf(entry)}/combination`, message: `duplicate combination: ${combinationKey}` });
        }
        seenCombinations.add(combinationKey);
      }
    }
  }

  if (kind === "expected") {
    const seen = new Set<string>();
    for (const entry of entries) {
      const item = asRecord(entry);
      const key = `${String(item["tool_id"])}|${String(item["vertical_id"])}`;
      if (seen.has(key)) {
        problems.push({ path: `/${listPath}/${entries.indexOf(entry)}`, message: `duplicate tool-vertical pair: ${key}` });
      }
      seen.add(key);
    }
  }

  return problems;
}

function noteText(notes: string[]): string {
  if (notes.length === 0) {
    return "  (no cross-reference notes)\n";
  }
  return "  " + notes.map((note) => `${note}\n`).join("  ");
}

function catalogIds(): { roleIds: Set<string>; toolIds: Set<string>; verticalIds: Set<string> } {
  const roleIds = new Set<string>();
  const toolIds = new Set<string>();
  const verticalIds = new Set<string>();
  const load = (path: string, kind: string, set: Set<string>): void => {
    if (!existsSync(resolve(ROOT, path))) return;
    const root = asRecord(readJson(resolve(ROOT, path)));
    const entries = Array.isArray(root[kind]) ? (root[kind] as unknown[]) : [];
    for (const id of idsOf(entries, "id")) set.add(id);
  };
  load("data/roles.json", "roles", roleIds);
  load("data/tools.json", "tools", toolIds);
  load("data/verticals.json", "verticals", verticalIds);
  return { roleIds, toolIds, verticalIds };
}

function runValidation(ajv: Ajv2020, verboseNotes: boolean): number {
  const catalogs = catalogIds();
  const notes: string[] = [];
  let errorCount = 0;
  let loaded = 0;
  let skipped = 0;

  for (const target of TARGETS) {
    const fullPath = resolve(ROOT, target.path);
    if (!existsSync(fullPath)) {
      console.log(`SKIP  ${target.path} (missing; expected in a later milestone)`);
      skipped += 1;
      continue;
    }
    if (target.path.endsWith("golden-200.json")) {
      const data = readJson(fullPath);
      const validator = ajv.compile({ $ref: "https://agentsdb.co/schemas/naming.schema.json#/$defs/goldenSet" });
      const valid = validator(data);
      const problems: Problem[] = valid
        ? []
        : (validator.errors ?? [])
            .map((error) => ({ path: error.instancePath || "(root)", message: error.message ?? "invalid" }))
            .sort((a, b) => (a.path + a.message).localeCompare(b.path + b.message));
      if (problems.length === 0) {
        console.log(`OK    ${target.path}`);
        loaded += 1;
      } else {
        errorCount += problems.length;
        console.log(`ERR   ${target.path}`);
        for (const problem of problems) {
          console.log(`      ${problem.path}: ${problem.message}`);
        }
      }
      continue;
    }
    const data = readJson(fullPath);
    const schema = SCHEMAS.find((s) => s.key === target.schemaKey);
    if (!schema) {
      throw new Error(`schema key not registered: ${target.schemaKey}`);
    }
    const problems = validateDocument(ajv, schema.id, data);
    const cross = target.cross === null ? [] : checkCross(target.path, target.cross, data, catalogs, notes);
    const merged = [...problems, ...cross];
    if (merged.length === 0) {
      console.log(`OK    ${target.path}`);
      loaded += 1;
    } else {
      errorCount += merged.length;
      console.log(`ERR   ${target.path}`);
      for (const problem of merged) {
        console.log(`      ${problem.path}: ${problem.message}`);
      }
    }
  }

  if (verboseNotes) {
    console.log("Notes:");
    process.stdout.write(noteText(notes));
  }
  console.log(`Result: ${errorCount === 0 ? "PASS" : "FAIL"} (${loaded} file(s) validated, ${skipped} file(s) skipped, ${errorCount} problem(s))`);
  return errorCount === 0 ? 0 : 1;
}

function runFixtures(ajv: Ajv2020): number {
  const fixturesDir = resolve(ROOT, "scripts/fixtures");
  const fixtureSchemaKeys: Record<string, string> = {
    "invalid-roles.json": "roles",
    "invalid-tools.json": "tools",
    "invalid-verticals.json": "verticals",
    "invalid-naming.json": "naming",
    "invalid-overrides.json": "overrides",
  };
  const fileNames = readdirSync(fixturesDir).filter((name) => name.endsWith(".json")).sort();
  let failures = 0;

  for (const fileName of fileNames) {
    const schemaKey = fixtureSchemaKeys[fileName];
    const schema = SCHEMAS.find((s) => s.key === schemaKey);
    if (!schema) {
      console.log(`FAIL  ${fileName}: no schema mapped for this fixture`);
      failures += 1;
      continue;
    }
    let data: unknown;
    try {
      data = readJson(resolve(fixturesDir, fileName));
    } catch (error) {
      console.log(`PASS  ${fileName}: rejected by parser (${(error as Error).message})`);
      continue;
    }
    const problems = validateDocument(ajv, schema.id, data);
    if (problems.length > 0) {
      console.log(`PASS  ${fileName}: caught ${problems.length} problem(s)`);
    } else {
      console.log(`FAIL  ${fileName}: accepted invalid data (0 problems found)`);
      failures += 1;
    }
  }

  const emptyCatalogs: Array<{ label: string; schemaKey: string; data: unknown }> = [
    { label: "empty roles.json", schemaKey: "roles", data: { schema_version: "1.0", roles: [] } },
    { label: "empty tools.json", schemaKey: "tools", data: { schema_version: "1.0", tools: [] } },
    { label: "empty verticals.json", schemaKey: "verticals", data: { schema_version: "1.0", verticals: [] } },
    { label: "empty overrides.json", schemaKey: "overrides", data: { schema_version: "1.0", overrides: [] } },
    { label: "empty naming templates", schemaKey: "naming", data: { schema_version: "1.0", tool_templates: {} } },
  ];
  for (const item of emptyCatalogs) {
    const schema = SCHEMAS.find((s) => s.key === item.schemaKey);
    if (!schema) {
      throw new Error(`schema key not registered: ${item.schemaKey}`);
    }
    const problems = validateDocument(ajv, schema.id, item.data);
    if (problems.length === 0) {
      console.log(`PASS  ${item.label}: accepted (0 problems)`);
    } else {
      console.log(`FAIL  ${item.label}: rejected`);
      for (const problem of problems) {
        console.log(`      ${problem.path}: ${problem.message}`);
      }
      failures += 1;
    }
  }

  if (failures === 0) {
    console.log("Result: PASS (all fixtures behave as expected)");
  } else {
    console.log(`Result: FAIL (${failures} fixture(s) behaved unexpectedly)`);
  }
  return failures === 0 ? 0 : 1;
}

const mode = process.argv[2] === "--mode" ? (process.argv[3] ?? "validate") : "validate";
const ajv = buildAjv();
if (mode === "fixtures") {
  process.exitCode = runFixtures(ajv);
} else if (mode === "validate") {
  process.exitCode = runValidation(ajv, true);
} else {
  console.error(`Unknown mode: ${mode}. Use "validate" (default) or "fixtures".`);
  process.exitCode = 1;
}
