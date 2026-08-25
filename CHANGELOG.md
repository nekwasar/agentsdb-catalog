# Changelog

All notable changes to this repository are documented in this file.

The format follows Keep a Changelog: https://keepachangelog.com/
Version numbers follow Semantic Versioning: https://semver.org/

## Notes

- Commit messages MUST follow Conventional Commits: https://www.conventionalcommits.org/
- A version entry changes status from `draft` only after the review checklist is complete and signed.

## [Unreleased]

### Added

- 0.1.0 — Milestone M0, standards foundation:
  - Repository skeleton with the catalog layer layout.
  - Writing style guide (`docs/style-guide.md`).
  - Controlled vocabulary (`docs/glossary.md`).
  - Contribution standards for AI-assisted work (`docs/agent-standards.md`).
  - Peer review checklist (`docs/review/checklist.md`).
  - Decision record process and ADR-0001 (`docs/decisions/`).
  - Contribution rules (`CONTRIBUTING.md`).
  - Initial git repository with `main` branch.
- 0.1.0 — Milestone M1, schema layer and validation:
  - JSON Schema 2020-12 documents and validation fixtures.
  - Validation script `scripts/validate.ts` (AJV) with default and fixture modes.
  - Failure fixtures in `scripts/fixtures/` (one per catalog).
  - Decision record ADR-0002 (validation approach).
  - Governance-metadata fields in every entry (`status`, `last_reviewed_by`, `source_refs`).
  - Cross-reference checks: identifier uniqueness, tool affinity, override combinations, golden-set pairs. Noted as `draft`.
- 0.1.0 — Milestone M2, tools catalog data (`data/tools.json`):
  - Ten tool entries, each with capabilities, prompt fragment, MCP tool schema, constraints, runtime, and governance metadata.
  - Glossary additions for tooling vocabulary (MCP, headless browser, sandbox, embedding, allowlist, EXIF; 10 entries). Noted as `draft`.
- 0.1.0 — Milestone M3, roles catalog data (`data/roles.json`):
  - 50 role entries across the 8 clusters, each with thinking style, priorities, output structure, interaction style, and tool affinity.
  - Prose compliance pass: every sentence within the 20-word rule; prohibited-term scan clean.
  - Self-review corrections: 78 over-length sentences reworked; one prohibited term removed. Noted as `draft`.
- 0.1.0 — Milestone M4, verticals catalog data (`data/verticals.json`):
  - 20 vertical entries, each with domain context, 11-13 domain terms, cited regulations (1-3 each), constraints, examples, and governance metadata.
  - 28 regulation references verified via web search on 2026-08-25.
  - Every cited URL was observed in an official publisher source during verification.
  - Self-review corrections: misplaced source reference replaced with a verified one; two non-standard terms corrected. Noted as `draft`.
- 0.1.0 — Milestone M5, naming data and golden set:
  - `samples/golden-200.json`: the 200-tile reference set for `project-strategist` from the product specification.
  - Naming procedure (ADR-0003): nouns keyed tool-vertical, suffixes keyed tool-role, uniform template `{vertical_noun} {role_suffix}`.
  - `naming/` data files derived deterministically by `scripts/derive-naming.ts`; `data/overrides.json`: 11 curated cells from the golden set.
  - `scripts/name-check.ts` verification: 189/200 raw (94.5%), 200/200 with overrides, zero duplicate titles across the 10,000 combination space.
  - Naming schema updated to the hierarchical keying. Noted as `draft`.
- 0.1.0 — Milestone M6, composition rules:
  - `docs/compose.md`: compilation order, fragment budgets, universal tail, requirement identifiers (`RLT-*`), determinism and drift rules.
  - `scripts/compose.ts`: deterministic compiler (render, samples, drift modes).
  - Three reference compilations in `samples/compiled/`.
  - Drift test: 10,000/10,000 combinations byte-identical. Noted as `draft`.
- 0.1.0 — Milestone M7, validation harness:
  - Unified check battery `npm run check`. The battery has 12 checks for content, style, schema, naming, coverage, determinism, and type safety.
  - `scripts/coverage.ts` (full 10,000-combination coverage), `scripts/diff.ts` (snapshot change detection), `scripts/sample-report.ts` (8 representative compilations).
  - Snapshot baseline under `samples/state/`. Noted as `draft`.
- 0.1.0 — Milestone M8, field reference (`docs/catalog-details.md`):
  - Single self-contained reference. It covers architecture, field tables for all five data shapes, the enumerated registry, the naming procedure, and composition.
  - It also covers the command set, the check battery, the gates, and the deferred scope.
  - Glossary term `check battery` added. Noted as `draft`.
