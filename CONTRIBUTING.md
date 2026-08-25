# Contributing

This document defines how changes are made to this repository. All contributors, human and automated, MUST follow these rules.

## Required reading

Before the first change, read all of the following:

- `docs/agent-standards.md` — mandatory
- `docs/glossary.md`
- `docs/style-guide.md`
- `CONTRIBUTING.md` (this document)

## Branch names

- Milestone work: `milestone/m1-schemas`, `milestone/m2-tools`, and so on.
- Corrections: `fix/<short-description>`.
- Additions: `feature/<short-description>`.

## Commit messages

Use Conventional Commits: `type(scope): description`.

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`, `revert`.

Scopes: `roles`, `tools`, `verticals`, `naming`, `schemas`, `scripts`, `docs`, `standards`, `meta`.

Example: `docs(standards): add glossary definition for agent configuration`

## Change process

1. State the change in one sentence.
2. If the change affects a documented rule or architecture, record a decision record in `docs/decisions/` BEFORE the change. The record must be accepted before the change is reviewed.
3. Make the change.
4. Run validation. The validation harness is introduced in milestone M7. Until then, the review checklist in `docs/review/checklist.md` is the acceptance gate.
5. Update `CHANGELOG.md`.
6. Request review. The change is closed only after the reviewer signs the checklist.

## Definition of done

A change is complete when ALL of the following hold:

- The review checklist is complete and signed.
- The changelog is updated.
- No prohibited terms appear in any prose (see `docs/style-guide.md`).
- No undefined terms appear in prose (see `docs/glossary.md`).
- No fabricated facts: every domain claim has a source reference.
- No secrets are stored in the repository.
- The change is not reported complete without evidence that checks were run.
