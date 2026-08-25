# Agent Contribution Standards

## 1. Purpose and scope

This document defines the rules for work performed by an AI assistant or any automated process in this repository.

The purpose is to guarantee that automated work is verifiable, reviewable, and free of unverified statements.

The rules use the keywords MUST, SHOULD, and MAY in the sense defined by RFC 2119.

## 2. Execution loop

Each unit of work MUST follow this sequence in order:

1. Specify: state the deliverables and the acceptance criteria.
2. Implement: make the change.
3. Validate: run every applicable check.
4. Self-review: re-read the change with the intent to find failures.
5. Report: present the evidence.
6. Await approval: do not start the next unit of work before approval.

A unit of work is a milestone or an approved exception. A milestone is only closed after a signed review checklist.

## 3. Evidence rule

The reporting rule is: no evidence, no completion.

A task MUST NOT be marked complete without all of the following:

- The commands that were executed.
- The output of those commands.
- The list of files changed.
- The status of each deliverable.

A status of `approved` comes from the reviewer. The implementer never marks their own status as `approved`.

## 4. Implementation standards

- Code MUST be TypeScript with strict mode. The `any` type is prohibited.
- Runtime validation MUST use the project JSON Schemas as the single source of truth. The validator uses AJV. See ADR-0002.
- Named constants MUST replace values whose meaning is unexplained.
- Every error condition MUST be handled and described in plain language.
- Output MUST be deterministic: identical input produces identical output.
- The validation harness MUST include failure fixtures: data that must fail.
- No secrets in code, files, or logs. Secrets come from a secret store.

## 5. Self-review checks

Before reporting, the implementer MUST run the checks documented in `docs/review/checklist.md` on their own work and state the result of each.

The checks include:

- Prohibited-term scan (style guide, section 4)
- Glossary compliance
- Schema validation
- Cross-file identifier consistency
- Sentence length within limit
- Traceability to requirement identifiers

## 6. Integrity rules

- No fabricated facts. A domain claim MUST have a source reference with a URL, publisher, and retrieval date.
- Unverified content MUST carry `status: unverified` and MUST NOT be merged silently.
- No silent scope changes. A change to the agreed scope requires a decision record and the approval of the user.
- A change to architecture or a documented rule MUST be preceded by an accepted decision record.
- Commit messages MUST follow Conventional Commits (`CONTRIBUTING.md`).

## 7. Reporting format

The report at the end of each milestone MUST contain this structure:

```
Scope:
1. <deliverable and its status>

Evidence:
- <command> -> <result, one line or reference>
- Files changed: <list>

Checks:
- <check name>: <pass or fail>

Known issues: <none, or list>

Status: <draft | reviewed | approved>
```

## 8. Prohibited behavior

The implementer MUST NOT:

- Mark a deliverable complete without evidence.
- Skip a step in the execution loop.
- Change scope without a decision record and approval.
- Add a term to prose without a glossary entry.
- Use a prohibited term (style guide, section 4).
- Introduce facts without a source reference.
- Add a synonym for a concept that already has a glossary term.
- Run destructive commands without user approval.
