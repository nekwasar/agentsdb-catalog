# ADR-0002: Validation approach

| Item | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-08-25 |
| Deciders | AI assistant (implementer), user (authority) |

## Context

The catalog data must be validated against two contracts. The first contract is the JSON Schema documents. They are the published contract of each data file. The second contract is the cross-file rules. They cover identifier uniqueness and reference integrity.

Options considered:

| Option | Evaluation |
| --- | --- |
| AJV against the JSON Schemas | One source of truth: the schema documents. No type drift. Selected. |
| Zod schemas defined in code | Type-safe but duplicates the contract in code; drift risk between `schemas/` and `scripts/`. Rejected. |
| Both, with a cross-check | Two sources to maintain. Rejected. |

## Decision

- The JSON Schema documents in `schemas/` are the single source of truth for data shape.
- The validator uses AJV (Draft 2020 vocabulary) against those documents.
- Cross-file rules (uniqueness, reference integrity) are implemented in `scripts/validate.ts`.
- Failure fixtures in `scripts/fixtures/` prove that invalid data is rejected. The fixture mode is part of the review gate.

## Consequences

- Changes to a data shape are made once, in the schema document.
- TypeScript strict checking covers the validator code. Schema documents stay the contract.
- The validation harness introduced in milestone M7 extends this script rather than replacing it.
