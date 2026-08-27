# Tasks: Multiple Addresses (Frontend)

**Input**: Design documents from `specs/002-multi-address/` (plan.md, quickstart.md);
backend contract from `event-sf-backend/specs/002-multi-address/data-model.md`.

**Tests**: Included where the repo has a pattern to extend.

**Organization**: By user story from `spec.md`. Backend tasks live in
`event-sf-backend/specs/002-multi-address/tasks.md` and are not duplicated here.

## Phase 1: Foundational — types, schema, API client

- [ ] T001 In `src/lib/contacts/types.ts`: remove `address`/`city`/`state`/`postal_code`/`country` from `Contact` and `ContactInput`; add `AddressType = "home" | "work" | "other"`, `Address` (id, contact_id, type, street, city, state, postal_code, country, created_at, updated_at), `AddressInput` (Omit<Address, "id"|"contact_id"|"created_at"|"updated_at">); add `addresses: Address[]` to `Contact`
- [ ] T002 In `src/lib/contacts/schema.ts`: remove the "Address" group and its 5 fields from `CONTACT_FIELD_GROUPS`/`contactInputSchema`; add `addressInputSchema` (type enum + the same `optionalText` helpers for street/city/state/postal_code/country) and an `ADDRESS_FIELDS` metadata array for the address form's inputs
- [ ] T003 In `src/lib/contacts/format.ts`: change `addressLine(contact: Contact)` to `addressLine(address: Address)`; add `groupAddressesByType(addresses: Address[]): Record<AddressType, Address[]>`
- [ ] T004 In `src/lib/contacts/api.ts`: add `listAddresses(contactId)`, `createAddress(contactId, input)`, `updateAddress(contactId, addressId, patch)`, `deleteAddress(contactId, addressId)`, hitting `/api/v1/contacts/{contactId}/addresses[/{addressId}]`, following the existing `apiJson`/`apiFetch`/error-translation pattern

**Checkpoint**: Types/schema/API compile and typecheck; ready for UI work.

---

## Phase 2: User Story 1 — Add multiple addresses to a contact (P1)

- [ ] T005 [US1] Create `src/components/contacts/AddressFormDialog.tsx`: type select (Home/Work/Other) + street/city/state/postal_code/country inputs, submits via a new server action
- [ ] T006 [US1] Add `saveAddressAction` to `src/app/contacts/actions.ts` (create when no `addressId`, update when present), following `saveContactAction`'s `FormState`/`revalidatePath` shape
- [ ] T007 [US1] Create `src/components/contacts/AddressList.tsx`: renders `groupAddressesByType(addresses)` as labeled sections (Home/Work/Other), each address showing `addressLine(address)` plus edit/delete actions; renders an empty state when `addresses.length === 0`
- [ ] T008 [US1] Wire `AddressList` + an "Add address" trigger for `AddressFormDialog` into `src/app/contacts/[id]/page.tsx`, replacing the old single `addressLine(contact)` `Row`
- [ ] T009 [US1] Test: two addresses of different types both render under their own section, in a new `AddressList` test
- [ ] T010 [US1] Test: two addresses of the *same* type both render, not merged/deduped (FR-004), in the same test file

**Checkpoint**: Add-and-view flow demoable per `quickstart.md` steps 2–3.

---

## Phase 3: User Story 2 — Edit and remove individual addresses (P2)

- [ ] T011 [US2] Add `deleteAddressAction` to `src/app/contacts/actions.ts`, following `deleteContactAction`'s shape
- [ ] T012 [US2] Wire edit (opens `AddressFormDialog` pre-filled) and delete (reuses the confirm pattern from `DeleteContactButton.tsx`) actions per address row in `AddressList.tsx`
- [ ] T013 [US2] Manual check: editing one address doesn't affect its sibling; changing an address's type preserves its content, per `quickstart.md` step 4

---

## Phase 4: User Story 3 — Migrate existing single-address contacts (P2)

- [ ] T014 [US3] Manual check: a seeded contact's detail page shows its original address as one Home entry (backend-side migration, frontend just needs to render `contact.addresses` correctly), per `quickstart.md` step 1

---

## Phase 5: Edge cases

- [ ] T015 Manual/e2e check: a brand-new contact's detail page shows a clear empty state for addresses (per `quickstart.md` step 6)
- [ ] T016 Confirm the address form's type selector only offers Home/Work/Other and the client-side schema rejects anything else before hitting the API

## Phase 6: Polish

- [ ] T017 Run `npm run typecheck` and `npm run lint`, fix any issues
- [ ] T018 Run `npm test` (and e2e if applicable), confirm no regressions
- [ ] T019 [P] Open PR (`feat/multi-address` → fork's own `main`), run `/review`, then `/improve`, apply or reply to each suggestion, merge — coordinate with the matching backend PR so both land together

## Dependencies

- Phase 1 blocks all others.
- Phase 2 depends on Phase 1; Phase 3 depends on Phase 2 (list must exist before per-row actions).
- Phase 4 depends on Phase 1 only.
- Phase 5 depends on Phase 2.
- Phase 6 is last.
- **Sequencing note**: this whole feature starts only after Challenge 1 (`feat/contact-photo`) is merged in both repos, and its own PR should land alongside the backend's `feat/multi-address` PR since the contract changes together (removed flat fields).
