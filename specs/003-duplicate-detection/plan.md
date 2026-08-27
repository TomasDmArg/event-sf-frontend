# Implementation Plan: Duplicate Contact Detection (Frontend)

**Branch**: `feat/duplicate-detection` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-duplicate-detection/spec.md`;
backend contract from `event-sf-backend/specs/003-duplicate-detection/plan.md`:
`GET /api/v1/contacts/duplicates` returns candidate pairs with reasons;
`POST /api/v1/contacts/merge` takes `{primary_id, secondary_id, field_resolutions?,
photo_from?}` and returns the merged `ContactRead`.

## Summary

Add a `/contacts/duplicates` page listing flagged pairs with their reasons (badge per
reason: email/phone/similar name), a merge action per pair that opens a conflict
picker only when the two contacts actually disagree on a scalar field or both have a
photo, and a client-side "dismiss" (session-only, per spec.md Assumptions — no
backend call). Reuses `ContactAvatar` for the side-by-side comparison.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router), React 19

**Primary Dependencies**: Existing only — `zod`, `lucide-react`, Tailwind. No new
dependency.

**Storage**: Dismissed-pair state is UI-only for this feature (per spec.md
Assumptions: "for this session at minimum") — component/URL state, not persisted;
`localStorage` is an acceptable minimal enhancement if time allows, not required.

**Testing**: Jest + Testing Library for the merge conflict logic (which fields show a
picker vs. which auto-resolve); Playwright e2e for the full flag → merge flow if time
allows.

**Target Platform**: Browser (Next.js SSR + client components), dev server against
the backend's `feat/duplicate-detection` branch.

**Project Type**: web-app (frontend half of a two-repo feature)

**Performance Goals**: N/A — demo-scale data.

**Constraints**: Built last, after Challenge 1 and Challenge 2 are merged in both
repos (per spec.md Assumptions and Constitution's development workflow) — this plan
assumes `Contact` already has `photo` and `addresses` from those features.

**Scale/Scope**: One new route (`/contacts/duplicates`), one new nav entry, 2–3 new
components, new API + action functions for detection/merge.

## Constitution Check

- **I. Ship-First Pragmatism**: PASS — one list page, one merge dialog, no separate
  "duplicates" data layer beyond the API response types.
- **II. Follow Existing Patterns**: PASS — new page follows the existing
  `(list)/page.tsx` server-component-fetches-then-renders pattern; new API functions
  follow `api.ts`'s conventions; merge action follows `actions.ts`'s `FormState`
  pattern where applicable.
- **III. Reviewed PR**: N/A at plan time — enforced at merge via Qodo.
- **IV. UI Reflects Relational Model Honestly**: PASS — merge explicitly unions
  addresses and surfaces conflicts rather than silently dropping data, matching the
  backend's real relational merge semantics.
- **V. No Restart Mid-Demo**: PASS — last feature built, no further restarts needed
  after it merges.
- **VI. Minimal Dependencies**: PASS — no fuzzy-matching library needed client-side
  (the backend does detection); no modal/dialog library — a simple in-page panel or
  `<dialog>` element suffices.

No violations.

## Project Structure

### Documentation (this feature)

```text
specs/003-duplicate-detection/
├── plan.md
├── quickstart.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── lib/contacts/
│   ├── types.ts                    # DuplicateReason, DuplicateCandidate, DuplicateCandidateList,
│   │                                  MergeRequest types mirroring the backend response/request shapes
│   └── api.ts                       # listDuplicateCandidates(), mergeContacts(request)
├── components/duplicates/
│   ├── DuplicateCandidateCard.tsx    # NEW: side-by-side contact summary (ContactAvatar + key fields),
│   │                                  reason badges, "Merge" and "Dismiss" actions
│   └── MergeConflictDialog.tsx        # NEW: shown only when scalar fields differ or both have a photo;
│                                     radio-per-field picker, submits to the merge action
└── app/contacts/
    ├── duplicates/page.tsx           # NEW: server component, calls listDuplicateCandidates(), renders
    │                                  a DuplicateCandidateCard per pair, empty state when none found
    └── actions.ts                     # New: mergeContactsAction, following the existing action pattern
```

**Structure Decision**: New `components/duplicates/` folder (parallel to
`components/contacts/`) since these components are about a *pair* of contacts, not a
single one — keeps `components/contacts/` scoped to single-contact concerns per
Constitution II's existing folder convention.

## Complexity Tracking

*No constitution violations — table intentionally omitted.*
