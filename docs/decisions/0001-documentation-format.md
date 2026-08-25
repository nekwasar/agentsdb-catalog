# ADR-0001: Documentation format

| Item | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-08-25 |
| Deciders | AI assistant (implementer), user (authority) |

## Context

The repository requires one standard format for all documentation. The format must be versioned with the content, readable in review tools, and free of additional infrastructure.

Options considered:

| Option | Evaluation |
| --- | --- |
| Markdown (CommonMark) in `docs/` | Versioned, rendered in review tools, no infrastructure. Selected. |
| Wiki system (Confluence, Notion) | Not versioned with content, access control needed. Rejected. |
| LaTeX | Not rendered in code review tools, unneeded complexity. Rejected. |
| RST | Limited tool support in the chosen stack. Rejected. |

## Decision

- All documentation is written in Markdown, CommonMark version.
- Every document is stored in `docs/`.
- One concept per document. Cross references link between documents.
- The writing rules follow `docs/style-guide.md`.
- Terms follow `docs/glossary.md`.
- Normative rules use the keywords of RFC 2119: MUST, SHOULD, MAY.

## Consequences

- Documentation is versioned with the content in git.
- Documentation is readable and diffable in code review tools.
- No additional platform or license is required.
- Prose is subject to the style guide and the glossary.
- The field reference document (milestone M8) will be one Markdown file in `docs/`.
