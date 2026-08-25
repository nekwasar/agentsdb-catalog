# ADR-0003: Naming procedure shape

| Item | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-08-25 |
| Deciders | AI assistant (implementer), user (authority) |

## Context

The naming procedure produces agent titles from role, tool, and vertical data. The golden set contains 200 curated titles for `project-strategist`. Inspection of the golden set shows a pattern. The final word of a title is mostly stable per tool. A small number of exceptions depend on the vertical. The domain phrase in a title is specific to a tool-vertical pair.

Options considered:

| Option | Evaluation |
| --- | --- |
| Title = `vertical_noun + role_suffix` with nouns keyed tool-vertical and suffixes keyed tool-role | Reproduces 189 of 200 golden titles exactly. The remaining 11 become official overrides. Selected. |
| Hand-authored template per tool-vertical with two placeholders | Equivalent expressiveness with more files and more review surface. The uniform template is derived from the same split. Rejected for maintenance cost. |
| Free-form per-cell titles without composition | No generalization to the other 49 roles. Rejected. |

## Decision

- Naming data files are keyed `tool_id` then `vertical_id` (templates, nouns) or `tool_id` then `role_id` (suffixes).
- The uniform template for every tool-vertical pair is `{vertical_noun} {role_suffix}`.
- The derived noun for a tool-vertical pair is the golden title minus the tool suffix. Where the golden title does not end with the tool suffix, the noun is the title minus its last word. The golden title is then recorded as an override.
- The naming procedure is deterministic: it always takes the first noun, the first template, and the first suffix.
- The verification rule has two parts. Procedure output must match at least 90 percent of the golden set without overrides. It must match 100 percent with overrides applied.

## Consequences

- `naming/templates.json`, `naming/vertical_nouns.json`, and `naming/role_suffixes.json` follow the keying above.
- The golden-200 file stays the reference for `project-strategist`.
- Curated exceptions live in `data/overrides.json` and are applied last.
- A derivation script is retained so the naming data can be regenerated and reviewed deterministically.
