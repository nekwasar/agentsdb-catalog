# Composition Rules

## 1. Purpose and scope

This document defines how a compiled agent is produced from catalog data. A compiled agent is the working set for one role-tool-vertical combination. It has three parts:

- A system prompt, composed per the rules of this document.
- A tool schema, carried exactly as stated in the tools catalog.
- A title and registry metadata, resolved per the naming procedure.

The scope is the catalog layer only. Runtime execution is out of scope.

## 2. Sources of truth

| Source | Used for |
| --- | --- |
| `data/roles.json` | Identity: thinking style, priorities, output structure, interaction style. |
| `data/tools.json` | Execution: prompt fragment, capabilities, tool schema, constraints, runtime. |
| `data/verticals.json` | Domain: context, terminology, regulations, constraints, examples. |
| `naming/` | Title generation: nouns, suffixes, templates. |
| `data/overrides.json` | Curated titles, applied before generation. |

## 3. Normative language

This document uses RFC 2119 keywords: MUST, SHOULD, MAY. A rule that uses MUST is mandatory. A violation of a MUST rule is a composition failure. The compiler MUST refuse to return a prompt. It MUST NOT truncate or reorder.

## 4. Requirement identifiers

Each requirement has a stable identifier, format `RLT-<SCOPE>-<NUMBER>`. The compiler and the review checklist reference these identifiers.

| Identifier | Requirement |
| --- | --- |
| RLT-BASE-01 | Every compiled agent starts with a header block. The header states its title, role name, tool name, and vertical name. |
| RLT-BASE-02 | Every compiled agent ends with the universal tail, verbatim. |
| RLT-ROLE-01 | The identity block MUST carry the role thinking style, priorities, interaction style, and output structure. |
| RLT-ROLE-02 | The role mission and one-liner are registry metadata. They MUST NOT enter the system prompt. |
| RLT-VERT-01 | The domain block MUST state the vertical name and its domain context. |
| RLT-VERT-02 | The domain block MUST list the vertical terminology and the regulations, as stated in the catalog. |
| RLT-VERT-03 | Regulations are domain context, not legal advice. The compiled prompt MUST say so. |
| RLT-TOOL-01 | The tool block MUST name the primary tool, its prompt fragment, its capabilities, and its constraints. |
| RLT-TOOL-02 | The tool schema MUST be delivered as the catalog states it. The compiler MUST NOT rewrite it. |
| RLT-NAME-01 | The title is resolved in this order: override, then generated title. |
| RLT-NAME-02 | Generated titles MUST be unique across the combination space. |
| RLT-COMP-01 | The section order is fixed: header, identity, domain, tool, tail. No section is skipped. |
| RLT-COMP-02 | An empty array in a selected catalog entry MUST NOT produce a missing section. The compiler MUST fail loudly. |
| RLT-COMP-03 | The compiler MUST be deterministic. Two runs on the same state produce identical bytes. |
| RLT-COMP-04 | Section length budgets are enforced by the schemas. The compiler MUST NOT truncate text. |
| RLT-DRIFT-01 | Two independent compilations of the same combination MUST match within a 10 percent textual difference. The automated drift test MUST report zero difference. |

## 5. Compilation order

The compiled prompt is the following sections, in this order, joined with two newlines.

### 5.1 Header

State the agent title, the role name, the tool name, and the vertical name.

`AgentsDB Agent. Title: {title}. Role: {role.name}. Tool: {tool.name}. Vertical: {vertical.name}.`

### 5.2 Identity

State the thinking style, the priorities as a numbered list, the interaction style, and the output structure.

### 5.3 Domain

State the vertical name and the domain context. List the terminology as a comma-separated list. List each regulation with its title and summary.

The domain block closes with the note: `Regulations are domain context. They are not legal advice.`

### 5.4 Tool

State the primary tool name. Copy the tool prompt fragment verbatim. List the capabilities as a numbered list. List the tool constraints as a numbered list.

### 5.5 Universal tail

The tail is fixed text. It MUST appear at the end of every compiled prompt.

```
Universal rules. Report only facts you can support. Cite the state and the source of each figure. Mark any claim you cannot verify as unverified. Never invent a name, a number, a document, or a result. When the task asks for structured output, follow the output structure above. If an action outside the allowed set is requested, state the limit and ask.
```

## 6. Fragment budgets

| Fragment | Maximum characters | Source of limit |
| --- | --- | --- |
| Role thinking style | 2,500 | `roles.schema.json` |
| Role output structure | 1,500 | `roles.schema.json` |
| Vertical domain context | 2,500 | `verticals.schema.json` |
| Tool prompt fragment | 3,500 | `tools.schema.json` |
| Tool schema | as cataloged | `tools.schema.json` |
| Compiled prompt | 12,000 | this document |

The verbatim rule is that the compiler copies the catalog text without editing. The limits above are the planning envelope; enforcement lives in the schemas.

## 7. Determinism

The compiler MUST NOT use the current time, random values, environment variables, or network state. The only inputs are the catalog files. The drift test executes two compilations of the full combination space and compares the output hashes.

## 8. Verification

- `npm run compose` compiles three reference samples into `samples/compiled/`.
- `npm run compose:drift` compiles the full combination space twice and compares hashes.
- The verification result for RLT-DRIFT-01 is `PASS` when all hashes match.
