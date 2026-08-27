# Tasks: Contact Photo (Frontend)

**Input**: Design documents from `specs/001-contact-photo/` (plan.md, quickstart.md);
backend contract from `event-sf-backend/specs/001-contact-photo/data-model.md`.

**Tests**: Included where the repo already has a pattern to extend (`__tests__/`).

**Organization**: By user story from `spec.md`. Backend tasks live in
`event-sf-backend/specs/001-contact-photo/tasks.md` and are not duplicated here.

## Phase 1: Foundational — wire types, validation, avatar upgrade

- [ ] T001 Add `photo: string | null` to `Contact` in `src/lib/contacts/types.ts` (already flows into `ContactInput` via the existing `Omit<...>`)
- [ ] T002 Add a `photo` field to `contactInputSchema` in `src/lib/contacts/schema.ts`: optional string, refined to either `null`/empty or a valid `data:image/(jpeg|png|webp|gif);base64,...` string under ~2.7 MB of encoded text (≈2 MB decoded)
- [ ] T003 Extend `ContactAvatar` (`src/components/contacts/ContactAvatar.tsx`) props to accept an optional `photo`; when present render `<img src={photo} className="h-{size} w-{size} rounded-full aspect-square object-cover" />`, otherwise keep the existing initials/hue rendering unchanged
- [ ] T004 Create `src/components/contacts/PhotoInput.tsx`: `<input type="file" accept="image/jpeg,image/png,image/webp,image/gif">`, client-side type/size check on `onChange`, a preview thumbnail, and a hidden `<input type="hidden" name="photo">` carrying the current value so it participates in the form's normal `FormData` submit
- [ ] T004a Implement the downscale step in `PhotoInput.tsx` (per Clarifications): draw the selected file onto an offscreen `<canvas>` capped at e.g. 512px on the longest edge, call `canvas.toDataURL("image/jpeg", 0.85)` to get the downscaled base64 string, and use that (not the raw file) as the hidden input's value and the preview `src`

**Checkpoint**: `ContactAvatar` renders correctly for both photo and no-photo props in isolation (Storybook-less manual check or a quick test).

---

## Phase 2: User Story 1 — Add a photo to a contact (P1)

- [ ] T005 [US1] Wire `PhotoInput` into `ContactForm.tsx`: render it once (not per field-group), pre-fill from `contact?.photo`, and ensure its hidden input's `name="photo"` is picked up by `formDataToValues`/the submit (extend `formDataToValues` in `schema.ts` if it currently only reads `CONTACT_FIELDS`)
- [ ] T006 [US1] Test: submitting the create form with a valid photo results in `parsed.data.photo` matching the encoded string (unit test on `contactInputSchema` + a component test on `ContactForm` if the repo's existing test setup supports it)
- [ ] T007 [US1] Manual check: replacing an existing photo on edit shows the new one after save (per `quickstart.md` step 1)

---

## Phase 3: User Story 2 — Circular avatar with initials fallback (P1)

- [ ] T008 [US2] Confirm `ContactsTable.tsx` passes `contact.photo` into `<ContactAvatar contact={contact} size="sm" />` (extend the `contact` prop type/usage as needed)
- [ ] T009 [US2] Confirm `[id]/page.tsx` (detail page) passes `contact.photo` into `<ContactAvatar contact={contact} size="lg" />`
- [ ] T010 [US2] Manual/visual check across list + detail: photo avatar is circular and cropped, initials avatar is the same size/shape, per `quickstart.md` steps 2–3

---

## Phase 4: User Story 3 — Remove a contact's photo (P3)

- [ ] T011 [US3] Add a "remove photo" affordance to `PhotoInput.tsx` that clears the hidden input's value (sets it to empty string, which `contactInputSchema`'s `optionalText`-style transform turns into `null`)
- [ ] T012 [US3] Manual check: remove photo + save reverts the avatar to initials, per `quickstart.md` step 5

---

## Phase 5: The "no silent wipe" fix (blocking correctness, not a separate story)

- [ ] T013 Verify (don't assume) that `ContactForm`'s `valueFor()` and `PhotoInput`'s pre-fill correctly resend `contact.photo` on every PUT when the user hasn't touched the photo control — add a regression test or manually confirm per `quickstart.md` step 4, since `saveContactAction` uses `replaceContact` (PUT) and the API does not preserve omitted fields (per backend `data-model.md`)

## Phase 6: Polish

- [ ] T014 Run `npm run typecheck` and `npm run lint`, fix any issues
- [ ] T015 Run `npm test` (and `npm run test:e2e` if a relevant e2e spec exists/is added), confirm no regressions
- [ ] T016 [P] Open PR (`feat/contact-photo` → fork's own `main`), run `/review`, then `/improve`, apply or reply to each suggestion, merge — coordinate with the matching backend PR so both land together

## Dependencies

- Phase 1 blocks all others.
- Phases 2–4 can mostly proceed in parallel once Phase 1 is done, but T005 (wiring `PhotoInput` into `ContactForm`) is a prerequisite for T007–T013.
- Phase 5 depends on Phase 2 and Phase 4 (both add/replace and remove must exist to verify the carry-through in both directions).
- Phase 6 is last, and this feature's PR should merge together with (or immediately after) the backend's `feat/contact-photo` PR.
