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
