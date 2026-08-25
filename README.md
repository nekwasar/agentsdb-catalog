# AgentsDB — Catalog Repository

AgentsDB defines a catalog of AI agents. Each agent is a combination of three primitives:

| Primitive | Count | Function |
| --- | --- | --- |
| Role | 50 | Defines how the agent thinks and structures its work. |
| Tool | 10 | Defines an execution capability the agent can use. |
| Vertical | 20 | Defines the domain context the agent operates in. |

The combination space totals 10,000 agent configurations (50 x 10 x 20).

## Scope of this repository

This repository contains the catalog definition layer only:

- Structured catalog data in `data/`
- Schemas that govern that data in `schemas/`
- The naming procedure and its supporting data in `naming/`
- Supporting sample data in `samples/`
- Documentation, including the standards and the field reference, in `docs/`

The platform layer (web interface, execution runtime, database) is out of scope. It will be defined in a separate repository.

## Repository layout

| Path | Content |
| --- | --- |
| `data/` | The three catalog data files: `roles.json`, `tools.json`, `verticals.json`. |
| `schemas/` | JSON Schema documents for each data file. |
| `naming/` | Data that drives the naming procedure. |
| `samples/` | Reference data, including the golden set. |
| `scripts/` | Validation scripts. Introduced from milestone M1 onward. |
| `docs/` | Standards and reference documentation. |

## Project standards

Each standard is documented, normative, and enforced at review time.

| Standard | Document |
| --- | --- |
| Terminology: one concept, one term (ISO 704) | `docs/glossary.md` |
| Writing style: plain language, RFC 2119 | `docs/style-guide.md` |
| Rules for AI-assisted contributions | `docs/agent-standards.md` |
| Peer review | `docs/review/checklist.md` |
| Architecture decisions | `docs/decisions/` |

## Status

| Item | Value |
| --- | --- |
| Current milestone | M9 — release |
| Current version | 0.1.0 |
| Repository status | `approved` — 91 catalog entries signed off under `0.1.0 gate` |
| Next milestone | Platform repository (separate scope) |

Milestone order:

- M0 foundation
- M1 schemas
- M2 tools data
- M3 roles data
- M4 verticals data
- M5 naming data
- M6 composition rules
- M7 validation harness
- M8 field reference (`docs/catalog-details.md`)
- M9 release

Each milestone has one review gate. Each gate requires a passing check battery.

## How to contribute

Read `CONTRIBUTING.md` before any change. Read `docs/agent-standards.md` if you contribute as an AI assistant or automated process.
