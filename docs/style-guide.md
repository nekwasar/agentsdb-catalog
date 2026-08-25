# Writing Style Guide

## 1. Purpose and scope

This guide defines the writing rules for all prose in this repository.

The rules apply to:

- Documentation files in `docs/`
- `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`
- Descriptive text inside catalog data files (`data/`, `naming/`)

The rules do NOT apply to identifiers, file names, values, or code.

## 2. Authority

This guide uses the keywords MUST, SHOULD, and MAY in the sense defined by RFC 2119.

- MUST: mandatory. A change that violates a MUST rule is rejected.
- SHOULD: required unless a documented reason applies.
- MAY: optional.

The glossary (`docs/glossary.md`) is the authority on terminology. This guide is the authority on phrasing.

## 3. Plain language rules

### 3.1 Sentence length

Each prose sentence SHOULD contain 20 words or fewer. Technical names and lists in table cells are exempt.

### 3.2 Paragraph length

Each paragraph SHOULD contain 5 sentences or fewer.

### 3.3 Word choice

- Use the simplest word that carries the exact meaning.
- Prefer: `use` (not `utilize`), `show` (not `demonstrate` where the meaning is specific), `verify` (not `check` in steps, `check` as a noun), `define` (not `formalize`).
- One concept, one term. A concept MUST use the glossary term in all prose. Do NOT use synonyms for the same concept.

### 3.4 Voice

Prefer the active voice. Example: `The validator rejects the file.` Not: `The file is rejected by the validator.`

### 3.5 Abbreviations

- Spell out an abbreviation at first use: `Model Context Protocol (MCP)`.
- Do NOT invent abbreviations.
- Use only abbreviations that are defined in the glossary.

### 3.6 Definite facts

- Do NOT write statements without basis. A domain claim MUST carry a source reference.
- Do NOT use superlatives to replace evidence.
- Do NOT describe future capabilities as present.

## 4. Prohibited terms

The project does NOT use marketing language, metaphors, or vague phrases.

### 4.1 Marketing superlatives

The following MUST NOT appear in prose:

- best-in-class
- cutting-edge
- game-changing
- ground-breaking
- next-generation (also: next-gen)
- revolutionary
- seamless
- state-of-the-art
- supercharging
- top-tier
- world-class
- hyper-specialized

### 4.2 Metaphorical or figurative language

The following MUST NOT appear as substitutes for technical terms:

- secret sauce
- magic
- hands (as a term for execution capabilities)
- lanes (as a term for work streams)
- slices (as a term for partial implementations)
- engine (except as part of a factual name, such as `search_engine`)

Use the technical term instead: `capability`, `work stream`, `implementation`, `component`.

### 4.3 Vague or misleading phrases

The following MUST NOT appear in prose:

- instantly (as a claim of speed)
- effortless
- frictionless
- one-stop-shop
- powerful (as a standalone claim)
- robust (without a measure)
- scalable (without a measure)

### 4.4 Buzzwords

The following MUST NOT appear as verbs or claims:

- leverage (as a verb)
- unleash
- unlock
- empower
- disrupt (as a claim)
- paradigm (except in a factual context)
- synergy

## 5. Formatting

- Use one H1 heading per file.
- Use numbered headings for sequences.
- Use tables for lists of fields and terms.
- Use a bullet list for three or more parallel items.
- Use `backticks` for identifiers, field names, and file names.
- Use references instead of retyping content.

## 6. Compliance

The review checklist (`docs/review/checklist.md`) includes a language check. The validation harness, introduced in milestone M7, automates the prohibited-term scan against a list derived from section 4.
