# Release Checklist

This checklist governs the release of the catalog. The release is versioned by Semantic Versioning. The tag format is `catalog-v<major>.<minor>.<patch>`.

## 1. Content

- [ ] All entries in `data/roles.json`, `data/tools.json`, `data/verticals.json`, and `data/overrides.json` carry status `approved` and `last_reviewed_by` matching the release.
- [ ] The golden set (`samples/golden-200.json`) matches the naming verification result.
- [ ] No entry carries `status: draft`, `reviewed`, `unverified`, or a placeholder note.

## 2. Verification

- [ ] `npm run check` passes with all 12 checks green.
- [ ] `npm run validate:fixtures` passes.
- [ ] `npm run compose:drift` passes with zero drift.
- [ ] `npm run namecheck` reports 200 of 200 with overrides.
- [ ] The snapshot (`samples/state/snapshot.json`) reflects the current content.

## 3. Records

- [ ] `CHANGELOG.md` has a released version entry for this release.
- [ ] The release commit and the annotated tag exist in git history.
- [ ] The field reference (`docs/catalog-details.md`) matches the released content.

## 4. Sign-off

| Item | Value |
| --- | --- |
| Release version | 0.1.0 |
| Release date | 2026-08-25 |
| Reviewer | nekwasar |
| Verdict | approved |
| Notes | Sign-off recorded on the catalog layer. Platform layer moves to a separate repository. |
