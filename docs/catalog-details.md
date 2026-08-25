# AgentsDB Catalog Reference

## 1. Purpose and scope

This document is the field reference for the catalog layer. It states the shape of every data file and names every entry in the registry.

The scope is the catalog layer only. The platform layer is deferred. Section 8 lists what the deferred scope covers.

## 2. Catalog architecture

The catalog is defined by three primitives. A role states how an agent thinks. A tool states what an agent can execute. A vertical states the domain the agent works in.

The combination space is the product of the three primitives: 50 roles, 10 tools, 20 verticals. The space totals 10,000 agent configurations.

### 2.1 Files

| File | Purpose |
| --- | --- |
| `data/roles.json` | 50 role entries. |
| `data/tools.json` | 10 tool entries. |
| `data/verticals.json` | 20 vertical entries. |
| `naming/templates.json` | Title templates, keyed tool then vertical. |
| `naming/vertical_nouns.json` | Domain noun phrases, keyed tool then vertical. |
| `naming/role_suffixes.json` | Title suffixes, keyed tool then role. |
| `data/overrides.json` | Curated titles for specific combinations. |
| `samples/golden-200.json` | The 200-cell reference set. |

### 2.2 Derived artifacts

For each combination the compiler produces a compiled agent. A compiled agent is a system prompt, a tool schema, a title, and registry metadata. The composition rules are in `docs/compose.md`.

## 3. Data model

### 3.1 Common conventions

Every entry uses an identifier. The format is lowercase letters, numbers, hyphens or underscores. It starts with a lowercase letter.

Every entry carries governance metadata. The `status` field takes the values: `draft`, `reviewed`, `approved`, `published`. A status other than `draft` requires `last_reviewed_by`. Source references are objects with a URL, a publisher, and a retrieval date.

### 3.2 Role fields

| Field | Type | Required | Limits | Notes |
| --- | --- | --- | --- | --- |
| `id` | string | yes | 2-64 chars, identifier pattern | Unique per role. |
| `name` | string | yes | 2-80 chars | Display name. |
| `cluster` | enum | yes | 8 values | The cluster is one of: Operations, Analysis, Content, Technical, Commercial, Governance, People, Design. |
| `one_liner` | string | yes | 10-160 chars | Catalog blurb. |
| `mission` | string | yes | 120-700 chars | Registry metadata only. Not used in the system prompt. |
| `thinking_style` | string | yes | 200-2,500 chars | The behavioral core. Used in the system prompt. |
| `priorities` | array | yes | 3-5 items, 8-160 chars each | Ordered priorities. |
| `output_structure` | string | yes | 40-1,500 chars | Response contract. |
| `interaction_style` | enum | yes | 4 values | One of: formal, consultative, directive, collaborative. |
| `tool_affinity` | array | yes | 1-3 tool identifiers | Must reference existing tool ids. |
| `status` | enum | yes | 4 values | Review position. |
| `last_reviewed_by` | string | conditional | 2-80 chars | Required when status is not `draft`. |
| `source_refs` | array | no | per-entry limits | Optional. |

### 3.3 Tool fields

| Field | Type | Required | Limits | Notes |
| --- | --- | --- | --- | --- |
| `id` | string | yes | 2-64 chars, identifier pattern | Unique per tool. |
| `name` | string | yes | 2-80 chars | Display name. |
| `one_liner` | string | yes | 10-160 chars | Catalog blurb. |
| `capabilities` | array | yes | 4-10 items, 6-160 chars each | The distinct operations. |
| `prompt_fragment` | string | yes | 200-3,500 chars | Instructions for the tool lane. |
| `mcp_schema` | object | yes | fixed shape | Name, description, input, output. |
| `constraints` | array | yes | 1-5 items, 10-300 chars each | Limits and refusal rules. |
| `runtime` | enum | yes | 5 values | One of: browser, shell, api, sandbox, local. |
| `status` | enum | yes | 4 values | Review position. |
| `last_reviewed_by` | string | conditional | 2-80 chars | Required when status is not `draft`. |
| `source_refs` | array | no | per-entry limits | Optional. |

The `mcp_schema` sub-fields are `name`, `description`, `input`, and `output`. `name` uses the identifier pattern, max 64. `description` is 20-600 chars. `input` and `output` are objects with a `type` of `object` plus free-form properties.

### 3.4 Vertical fields

| Field | Type | Required | Limits | Notes |
| --- | --- | --- | --- | --- |
| `id` | string | yes | 2-64 chars, identifier pattern | Unique per vertical. |
| `name` | string | yes | 2-80 chars | Display name. |
| `domain_context` | string | yes | 200-2,500 chars | Injected domain knowledge. |
| `terminology` | array | yes | 10-15 items, 2-80 chars each | Established domain terms. |
| `regulations` | array | yes | 1-10 entries | Each with title, summary, source references. |
| `constraints` | array | yes | 1-5 items, 10-300 chars each | Domain hard rules. |
| `examples` | array | yes | 3-5 items, 20-300 chars each | Representative tasks. |
| `status` | enum | yes | 4 values | Review position. |
| `last_reviewed_by` | string | conditional | 2-80 chars | Required when status is not `draft`. |
| `source_refs` | array | yes | 1+ items | Verifies the domain context. |

A regulation entry has: `title` (3-160 chars), `summary` (60-600 chars), `source_refs` (1-3 items).

### 3.5 Naming data fields

| File | Key | Value | Limits |
| --- | --- | --- | --- |
| `naming/templates.json` | tool, then vertical | array of templates | 1-8 per pair, 10-160 chars each. Each template carries both placeholders. |
| `naming/vertical_nouns.json` | tool, then vertical | array of nouns | 1-10 per pair, 2-80 chars each. Unique per pair. |
| `naming/role_suffixes.json` | tool, then role | array of suffixes | 1-4 per pair, 4-120 chars each. Unique per pair. The first value is the default. |

The uniform template is `{vertical_noun} {role_suffix}`.

### 3.6 Override fields

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `combination` | object | yes | role, tool, vertical identifiers. One combination per entry. |
| `title` | string | yes | 10-160 chars |
| `summary` | string | yes | 30-300 chars |
| `reason` | string | yes | 10-300 chars |
| `status` | enum | yes | 4 values |
| `last_reviewed_by` | string | conditional | 2-80 chars |
| `source_refs` | array | no | per-entry limits |

## 4. Enumerated registry

### 4.1 Roles

| Cluster | Count | Roles |
| --- | --- | --- |
| Technical | 10 | Project Strategist, Product Architect, Software Developer, Systems Administrator, Security Specialist, Integration Specialist, Quality Inspector, Scientific Researcher, Data Analyst, Pattern Specialist |
| Operations | 10 | Planner / Concierge, Service Coordinator, Logistics Specialist, Resource Allocator, Facilities Specialist, Event Orchestrator, Inventory Strategist, Buyer / Sourcing Agent, Metrics Specialist, Forecaster |
| Commercial | 10 | Campaign Director, Sales Representative, Negotiator, Pricing Specialist, Financial Specialist, Curator / Recommender, Brand Specialist, Community Manager, Trend Analyst, Comparative Analyst |
| Content | 6 | Author / Writer, Translator / Interpreter, Editor / Proofreader, Presentation Designer, Media Producer, Storyteller |
| Analysis | 4 | Information Scout, Evaluator / Critic, Risk Evaluator, Knowledge Specialist |
| People | 4 | Tutor / Educator, Performance Coach, Advisor / Counselor, Customer Support Specialist |
| Governance | 4 | Auditor / Inspector, Compliance Specialist, Policy Analyst, Contract Specialist |
| Design | 2 | Experience Designer, Visual Artist |

The identifier for each role is the name in lowercase with hyphens. The full list with the interaction style per role is in `data/roles.json`.

### 4.2 Tools

| Id | Name | Runtime | Capabilities |
| --- | --- | --- | --- |
| `web_browser` | Web Browser | browser | 8 |
| `search_engine` | Search Engine | api | 6 |
| `code_interpreter` | Code Interpreter | sandbox | 6 |
| `http_client` | HTTP Client | api | 6 |
| `file_system` | File System | local | 6 |
| `vector_db` | Vector Database | local | 6 |
| `vision_ocr` | Vision OCR | api | 6 |
| `shell_terminal` | Shell Terminal | shell | 6 |
| `media_transcriber` | Media Transcriber | api | 6 |
| `message_dispatcher` | Message Dispatcher | api | 6 |

The capability lists and the tool schemas are in `data/tools.json`.

### 4.3 Verticals

| Id | Name | Terms | Regulations |
| --- | --- | --- | --- |
| `saas-cloud` | SaaS & Cloud Software | 12 | 3 |
| `web3-crypto` | Web3, Crypto & Decentralized Tech | 13 | 1 |
| `ecommerce` | E-Commerce & Digital Retail | 11 | 2 |
| `healthcare` | Healthcare, Biotech & Life Sciences | 12 | 2 |
| `real-estate` | Real Estate, PropTech & Construction | 12 | 1 |
| `fintech` | Fintech, Banking & Wealth Management | 12 | 1 |
| `legal-gov` | Legal, Governance & Regulatory Tech | 11 | 2 |
| `edtech` | EdTech & Academic Research | 12 | 2 |
| `gaming` | Gaming, Esports & Interactive Media | 12 | 2 |
| `media` | Media, Publishing & Entertainment | 12 | 2 |
| `supply-chain` | Supply Chain, Freight & Logistics | 12 | 2 |
| `cybersecurity` | Cybersecurity & Threat Intelligence | 13 | 1 |
| `clean-energy` | Clean Energy, Sustainability & Climate Tech | 12 | 2 |
| `automotive` | Automotive, Mobility & Transport | 12 | 1 |
| `travel` | Travel, Tourism & Hospitality | 12 | 1 |
| `food-bev` | Food & Beverage, Restaurant & Agriculture | 12 | 1 |
| `hr` | Human Resources & Recruiting Technology | 12 | 2 |
| `govtech` | Non-Profit, GovTech & Public Sector | 11 | 2 |
| `fitness` | Fitness, Personal Wellness & Sports | 12 | 1 |
| `hardware` | Hardware, IoT & Consumer Electronics | 12 | 2 |

The term lists, regulation contents, and cited sources are in `data/verticals.json`.

### 4.4 Naming data

The tool suffixes used for `project-strategist` set the frame of the naming procedure:

| Tool | Default suffix |
| --- | --- |
| `web_browser` | Tracker |
| `search_engine` | Agent |
| `code_interpreter` | Strategist |
| `http_client` | Planner |
| `file_system` | Generator |
| `vector_db` | Agent |
| `vision_ocr` | Auditor |
| `shell_terminal` | Strategist |
| `media_transcriber` | Strategist |
| `message_dispatcher` | Dispatcher |

The other 49 roles use a role word. The words are in `naming/role_suffixes.json`.

### 4.5 Overrides

Eleven overrides exist for `project-strategist`. They carry the curated titles that differ from the default suffix. The full list is in `data/overrides.json`.

### 4.6 Combination space

The space contains 10,000 combinations. Each combination resolves to a title, a system prompt, and a tool schema. All titles are unique. All prompts fit the compiled budget. The coverage runner verifies this on every check run.

## 5. Naming procedure

The procedure is deterministic. For a combination it first looks for an override. Without an override it composes the title from the noun, the template, and the suffix.

The derivation from the golden set is documented in `docs/decisions/0003-naming-procedure.md`. The golden set has 200 titles for `project-strategist`. The raw match is 189 of 200. The final match is 200 of 200 with overrides.

The verification is `scripts/name-check.ts`. It also audits title uniqueness across the space.

## 6. Composition

The composition rules are normative in `docs/compose.md`. Each rule has a requirement identifier. The compiler enforces the rules with a fixed section order.

### 6.1 Order

The order is header, identity, domain, tool, tail. No section is skipped. The compiler fails loudly rather than truncating.

### 6.2 Budgets

| Fragment | Maximum characters |
| --- | --- |
| Role thinking style | 2,500 |
| Role output structure | 1,500 |
| Vertical domain context | 2,500 |
| Tool prompt fragment | 3,500 |
| Compiled prompt | 12,000 |

### 6.3 Universal tail

The tail is fixed text. It states the reporting and verification rules. The verbatim text is in `docs/compose.md`.

### 6.4 Compiled samples

Three samples are in `samples/compiled/`. Eight per-cluster reports are in `samples/reports/`. The compiler regenerates both.

## 7. Quality assurance

### 7.1 Commands

| Command | Purpose |
| --- | --- |
| `npm run validate` | Schema and cross-file validation of all data files. |
| `npm run validate:fixtures` | Fixture suite. Invalid data must be rejected. |
| `npm run check` | The full 12-check battery. Use before every gate. |
| `npm run compose` | Writes the reference compilations. |
| `npm run compose:drift` | Determinism check over the full space. |
| `npm run coverage` | Coverage and budget audit of the space. |
| `npm run namecheck` | Golden-set and uniqueness verification. |
| `npm run reports` | Writes the per-cluster reports. |
| `npm run diff` | Change detection against the snapshot. |
| `npm run diff:snapshot` | Refreshes the snapshot after an approved milestone. |

### 7.2 Check battery

The battery has 12 checks. They cover content language, length, glossary, traceability, schema, naming, coverage, determinism, reports, and diffing.

### 7.3 Gates

Each milestone has one gate. The gate requires the check battery to pass and the review checklist to be signed. The snapshot is refreshed at the close of an approved milestone.

### 7.4 Override workflow

An override is added to `data/overrides.json`. It must state the combination, the curated title, a summary, a reason, and a status. The naming verification must still report a final match of 200 of 200.

## 8. Deferred scope

The execution runtime is deferred. It will include the provider adapters, the agentic loop, and the tool backends. The catalog data above is the input to that runtime.

The web platform is deferred. It will expose the registry, the agent pages, the chat interface, and the exports. The platform repository will consume this catalog.

The database seeding is deferred. Postgres will mirror the catalog as rows. The JSON files stay the source of truth.

The continuous integration pipeline is deferred. The check battery is ready for it. It runs from a single entrypoint with stable exit codes.

## 9. References

| Reference | Purpose |
| --- | --- |
| `docs/glossary.md` | Controlled vocabulary. |
| `docs/style-guide.md` | Writing rules. |
| `docs/compose.md` | Normative composition rules. |
| `docs/agent-standards.md` | Rules for automated contributions. |
| `docs/review/checklist.md` | Review gate. |
| `docs/decisions/` | Architecture decision records. |
| `scripts/check.ts` | The check battery entrypoint. |
