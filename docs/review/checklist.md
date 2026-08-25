# Review Checklist

This checklist is the acceptance gate for every change. The reviewer completes it in full. A missing check means the change is not approved.

## 1. Correctness

- [ ] Every domain claim has a source reference (URL, publisher, retrieval date).
- [ ] Every fact is verified. No claim relies on recollection without a reference.
- [ ] Every reference is accessible and supports the claim.
- [ ] No future capability is described as present.

## 2. Language and style

- [ ] No prohibited terms. The scan list is `docs/style-guide.md`, section 4.
- [ ] No undefined terms. Every technical term is defined in `docs/glossary.md`.
- [ ] One concept, one term. No synonyms for a defined concept.
- [ ] Sentences are 20 words or fewer. Paragraphs are 5 sentences or fewer.
- [ ] Abbreviations are spelled out at first use.
- [ ] Active voice is used. The text is plain and precise.

## 3. Schema and data

- [ ] Data files comply with their schemas. The validator reports zero errors.
- [ ] Each entry has the identifier and the required fields.
- [ ] Each identifier is unique and stable.
- [ ] Each reference to another entry points to an existing identifier.

## 4. Consistency

- [ ] Terms match the glossary. Values match their conventions.
- [ ] No duplicated content. Referenced content is not retyped.
- [ ] Naming conventions for files, fields, and identifiers are followed.

## 5. Documentation

- [ ] `CHANGELOG.md` is updated for the change.
- [ ] A decision record covers every architecture decision.
- [ ] The field reference (milestone M8) is in scope of the update if it exists.

## 6. Evidence

- [ ] `npm run check` passes with all 12 checks green.
- [ ] The change report lists the commands executed and their output.
- [ ] The change report lists all files changed.
- [ ] The status of each deliverable is stated.

## 7. Approval

- Condition: `approved` or `changes required`. A change with any open `[ ]` item requires changes.

## Sign-off

| Item | Value |
| --- | --- |
| Reviewer | |
| Date | |
| Verdict | `approved` or `changes required` |
| Notes | |
