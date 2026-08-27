# Tasks: Duplicate Contact Detection (Frontend)

**Input**: Design documents from `specs/003-duplicate-detection/` (plan.md,
quickstart.md); backend contract from
`event-sf-backend/specs/003-duplicate-detection/plan.md`.

**Tests**: Included for the merge conflict logic.

**Organization**: By user story from `spec.md`. Backend tasks live in
`event-sf-backend/specs/003-duplicate-detection/tasks.md` and are not duplicated here.

**Note**: Start only after Challenge 1 and Challenge 2 are merged in both repos.

## Phase 1: Foundational — types and API client

- [ ] T001 Add `DuplicateReason`, `DuplicateCandidate` (contact_a, contact_b, reasons), `DuplicateCandidateList`, `MergeRequest` types to `src/lib/contacts/types.ts`, mirroring the backend's response/request schemas
- [ ] T002 Add `listDuplicateCandidates()` and `mergeContacts(request: MergeRequest)` to `src/lib/contacts/api.ts`, following the existing `apiJson`/error-translation pattern

## Phase 2: User Story 1 — Detect likely duplicate contacts (P1)

- [ ] T003 [US1] Create `src/app/contacts/duplicates/page.tsx`: server component, calls `listDuplicateCandidates()`, renders one `DuplicateCandidateCard` per pair, empty state ("No possible duplicates") when the list is empty
- [ ] T004 [US1] Create `src/components/duplicates/DuplicateCandidateCard.tsx`: two `ContactAvatar` + name/email/phone summaries side by side, a badge per reason (`email`/`phone`/`similar_name`), "Merge" and "Dismiss" buttons
- [ ] T005 [US1] Add a nav entry to `/contacts/duplicates` in `AppShell.tsx` (or wherever the existing nav links live)
- [ ] T006 [US1] Manual check: a phone- or name-matched pair appears with the correct reason badge(s); a clearly distinct pair never appears, per `quickstart.md` steps 1–2, 6

## Phase 3: User Story 2 — Merge two duplicate contacts (P1)

- [ ] T007 [US2] Create `src/components/duplicates/MergeConflictDialog.tsx`: compares the two contacts' scalar fields (job_title, company, etc.) and photo; renders a picker only for fields that actually differ (or when both have a photo), auto-resolves identical/only-one-has-a-value fields without asking
- [ ] T008 [US2] Add `mergeContactsAction` to `src/app/contacts/actions.ts`: builds the `MergeRequest` from the dialog's picks (or a no-conflict pair), calls `mergeContacts`, revalidates `/contacts` and the duplicates page, redirects to the merged contact
- [ ] T009 [US2] Wire `DuplicateCandidateCard`'s "Merge" button to open `MergeConflictDialog` (skip straight to submit if there's nothing to resolve)
- [ ] T010 [US2] Test: `MergeConflictDialog`'s conflict-detection logic — differing fields produce a picker, identical/single-sided fields don't, in a new test file
- [ ] T011 [US2] Manual check: merged contact has the union of both contacts' addresses and a photo if either had one; the secondary contact is gone afterward, per `quickstart.md` steps 3–5

## Phase 4: Edge cases

- [ ] T012 Implement "Dismiss" on `DuplicateCandidateCard`: remove the pair from the rendered list client-side (component state; `localStorage` persistence is a nice-to-have, not required), per `quickstart.md` step 7
- [ ] T013 Manual check: a contact flagged against two different others shows two independent pairs; merging one doesn't affect the other

## Phase 5: Polish

- [ ] T014 Run `npm run typecheck` and `npm run lint`, fix any issues
- [ ] T015 Run `npm test` (and e2e if applicable), confirm no regressions
- [ ] T016 [P] Open PR (`feat/duplicate-detection` → fork's own `main`), run `/review`, then `/improve`, apply or reply to each suggestion, merge — coordinate with the matching backend PR

## Dependencies

- Phase 1 blocks all others.
- Phase 2 depends on Phase 1; Phase 3 depends on Phase 2 (card must exist before wiring merge into it).
- Phase 4 depends on Phase 2.
- Phase 5 is last.
- Whole feature depends on Challenge 1 and Challenge 2 being merged in both repos first.
