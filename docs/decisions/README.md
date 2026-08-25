# Decision Records

This directory stores decision records (ADRs).

A decision record documents an architecture decision. The record states what was decided, the context, and the consequences.

## Process

1. Create the next numbered file: `NNNN-<short-name>.md`.
2. Use the template below.
3. Record the decision BEFORE the change it describes.
4. Submit the change for review with the record.
5. Update the status once decided: `proposed`, `accepted`, `superseded`.

## Template

```markdown
# ADR-NNNN: <title>

| Item | Value |
| --- | --- |
| Status | proposed |
| Date | YYYY-MM-DD |
| Deciders | |

## Context

<problem the decision addresses>

## Decision

<what is decided, stated in concrete terms>

## Consequences

<what follows from the decision>

## Alternatives considered

<option: evaluation>
```

## Index

| Number | Title | Status |
| --- | --- | --- |
| 0001 | Documentation format | Accepted |
| 0002 | Validation approach | Accepted |
| 0003 | Naming procedure shape | Accepted |
