# Glossary

## 1. Purpose

This document defines the controlled vocabulary of the project. It follows ISO 704: one concept, one term.

The rules that apply to this document and every other document:

- Every technical term in prose MUST have a definition in this glossary.
- A concept MUST always be addressed by its glossary term. Do NOT use a synonym.
- A new term MUST be added to this glossary before first use in another document.
- A changed definition MUST be processed as a change to this file with a review.

## 2. Definitions

| Term | Definition | Notes |
| --- | --- | --- |
| Agent | An AI system that carries out tasks defined by one agent configuration. | See `agent configuration`. |
| Agent configuration | The complete definition of one agent: identifier, title, system prompt, tool schema, and metadata. | Derived from one role, one tool, and one vertical. |
| Role | One of the 50 primitives that define how an agent thinks: thinking style, work priorities, output structure. | See `thinking style`. |
| Tool | One of the 10 execution capabilities. Examples: web navigation, code execution. | Also described as `primitive tool`. |
| Tool schema | The definition of one tool: name, description, input, and output. Used when a language model calls the tool. | |
| Model Context Protocol | An open protocol for connecting language-model applications to tools and data sources. Abbreviation: MCP. | Published at modelcontextprotocol.io. Cited in the tools catalog. |
| MCP tool schema | The definition of a tool in the shape of the Model Context Protocol. | See `tool schema`. |
| Headless browser | A browser that runs without a visible window and is controlled by software. | Used by the `web_browser` tool. |
| Proxy | An intermediate server that carries network traffic on behalf of a client. | Used by the `web_browser` tool. |
| Sandbox | An isolated execution environment with resource limits and no network access. | Used by the `code_interpreter` tool. |
| Embedding | A numeric representation of text used to compare the meaning of texts. | Used by the `vector_db` tool. |
| Vector database | A database that stores embeddings and returns the text closest to a query. | Used by the `vector_db` tool. |
| Allowlist | A list of commands or channels that may run or be used without a pause. | Used by the `shell_terminal` tool. |
| EXIF | Exchangeable Image File Format. Metadata stored inside an image file. | Used by the `vision_ocr` tool. |
| Vertical | One of the 20 industry domains. It defines the domain context: terminology, regulations, constraints. | |
| Combination space | The set of all 10,000 role-tool-vertical combinations. | The project display name is `Registry Matrix`. Use `combination space` in prose. |
| Catalog | The authoritative content of this repository: the three data files, naming data, schemas, and documentation. | |
| Glossary | The controlled vocabulary of the project. One concept, one term. | This file. |
| Entry | One record inside a data file. | |
| Field | One named attribute of an entry. | |
| Identifier | The unique stable key of an entry. Format: lowercase letters, numbers, hyphens or underscores; starts with a lowercase letter. | Example: `project-strategist`, `web_browser`. |
| Data file | A JSON file that contains catalog data. | |
| Schema | A JSON Schema document that defines the permitted structure of a data file. | Version 2020-12, JSON Schema Draft 2020-12. |
| System prompt | The instruction text provided to a language model to define behavior. | Composition defined in milestone M6. |
| Prompt fragment | A part of the system prompt contributed by one entry: role thinking style, vertical domain context, tool instructions. | |
| Thinking style | The role field that defines how the agent prioritizes and structures reasoning. | |
| Domain context | The vertical field that defines sector knowledge: terminology, regulations, constraints. | |
| Naming procedure | The deterministic process that produces an agent title from role, tool, and vertical data. | |
| Golden set | The reference output used to verify the naming procedure. Contains 200 names for the `project-strategist` role. | |
| Override | An official value that replaces a generated value for one specific combination. | Stored in an overrides data file. |
| Validation | Automated checks that catalog data complies with schemas and project rules. | |
| Validation harness | The set of scripts that executes validation. | Introduced in milestone M7. |
| Status | The field that records the review position of an entry: `draft`, `reviewed`, `approved`, `published`. | |
| Review | A structured check of a change against the review checklist (`docs/review/checklist.md`). | |
| Decision record | A document that records an architecture decision: status, date, context, decision, consequences. | Also known as ADR. |
| ADR | Abbreviation of `decision record`. | |
| Milestone | A planned unit of work with defined deliverables, acceptance criteria, and one approval gate. | |
| Prohibited term | A term listed in the style guide that MUST NOT appear in prose. | See `docs/style-guide.md`, section 4. |
| Requirement identifier | A stable code that references one documented requirement. Format: `RLT-<SCOPE>-<NUMBER>`. Example: `RLT-ROLE-01`. | Defined in `docs/compose.md`. |
| Compiled agent | The working set for one role-tool-vertical combination: system prompt, tool schema, title, and metadata. | See `docs/compose.md`. |
| Composition | The deterministic production of a compiled agent from catalog data. | See `docs/compose.md`. |
| Universal tail | The fixed closing text of every compiled prompt. It states the reporting and verification rules. | See `docs/compose.md`. |
| Drift test | The verification that two compilations of the same state produce identical bytes. | Run as `npm run compose:drift`. |
| Check battery | The set of automated checks run by `npm run check`. | See `docs/catalog-details.md`, section 7. |
| Registry | The platform system that stores and serves the catalog. | Platform layer. Out of scope for this repository. |
| Language model | A machine-learning model that produces text. Abbreviation: LLM. | |
| JSON | JavaScript Object Notation. The file format for all catalog data. | |
| AI | Abbreviation of `artificial intelligence`. | Used sparingly; use `AI assistant` or `language model` when the meaning is specific. |
