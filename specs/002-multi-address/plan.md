# Implementation Plan: Multiple Addresses (Frontend)

**Branch**: `feat/multi-address` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-multi-address/spec.md`; backend
contract from `event-sf-backend/specs/002-multi-address/plan.md` +
`data-model.md`: `Contact` drops its flat address fields and gains
`addresses: AddressRead[]`; a new nested resource
`/api/v1/contacts/{contact_id}/addresses[/{address_id}]` handles address
create/update/delete. **Addresses are not part of `ContactCreate`/`ContactReplace`**
— they're managed through their own endpoints once a contact exists.

## Summary

Replace the flat address fields (`address`/`city`/`state`/`postal_code`/`country`) in
`Contact`/`ContactInput` with a nested `addresses: Address[]` on `Contact`, remove the
"Address" field group from the create/edit form entirely (per the backend contract,
addresses can't be set at contact-creation time), and add address management —
add/edit/delete, grouped by type — to the contact **detail** page, backed by new
`api.ts` functions and server actions. This mirrors where the backend put the
capability (a sub-resource of one contact) and matches every acceptance scenario in
`spec.md`, all of which are phrased as "on a contact, add/edit/delete an address" from
the detail view, not the create form.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router), React 19

**Primary Dependencies**: Existing only — `zod`, `lucide-react`, Tailwind. No new
dependency.

**Storage**: None client-side — addresses live on the backend, fetched as part of
`GET /contacts/{id}` (embedded `addresses` array) and mutated via the new nested
endpoints.

**Testing**: Jest + Testing Library for the new components/schema; Playwright e2e for
the add/edit/delete flow if the repo's `e2e/` suite already covers the contact detail
page (extend it) or add a focused new spec.

**Target Platform**: Browser (Next.js SSR + client components), dev server against
the backend's `feat/multi-address` branch.

**Project Type**: web-app (frontend half of a two-repo feature)

**Performance Goals**: N/A — demo-scale data.

**Constraints**: The create/edit contact form (`ContactForm.tsx`) must lose its
"Address" field group — `ContactInput` no longer has those fields once this ships, so
the form and the backend contract must change together (this is exactly why
Constitution I says finish and merge Challenge 1 before starting Challenge 2, and
Challenge 2's frontend/backend PRs should land together); a brand-new contact
therefore has zero addresses until the user adds one on its detail page after
creation — this is expected, not a bug (see spec.md Edge Cases: zero addresses shows
an empty state).

**Scale/Scope**: Touches `types.ts`, `schema.ts` (remove address fields from
`contactInputSchema`/`CONTACT_FIELD_GROUPS`, add a new `addressInputSchema`),
`format.ts` (`addressLine` moves from operating on `Contact` to operating on one
`Address`), `api.ts` (new address CRUD functions), `actions.ts` (new address server
actions), the detail page, and two new components (`AddressList`, `AddressFormDialog`
or inline form — see Structure Decision).

## Constitution Check

- **I. Ship-First Pragmatism**: PASS — reuses the existing detail-page layout
  (`Row`/`dl` pattern) for grouping rather than inventing a new page shell.
- **II. Follow Existing Patterns**: PASS — new `Address`/`AddressInput` types mirror
  `Contact`/`ContactInput`'s naming; new `addressInputSchema` mirrors
  `contactInputSchema`'s `optionalText`/`requiredText` helpers; new API functions
  mirror `api.ts`'s existing `create/replace/update/delete` shape and error
  translation (`toFieldErrors`, `apiErrorMessage`); new server actions mirror
  `actions.ts`'s `FormState`/`revalidatePath` pattern.
- **III. Reviewed PR**: N/A at plan time — enforced at merge via Qodo.
- **IV. UI Reflects Relational Model Honestly**: PASS by construction — addresses are
  a real add/edit/delete-able collection grouped by type, not fixed
  address1/address2-style inputs.
- **V. No Restart Mid-Demo**: PASS — this is Challenge 2, built and merged before any
  real demo data exists for it, per the hackathon's sequencing.
- **VI. Minimal Dependencies**: PASS — no new package; a simple inline form (not a
  modal library) is enough for add/edit.

No violations.

## Project Structure

### Documentation (this feature)

```text
specs/002-multi-address/
├── plan.md
├── quickstart.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── lib/contacts/
│   ├── types.ts                # Remove address/city/state/postal_code/country from Contact & ContactInput;
│   │                              add AddressType, Address, AddressInput interfaces; Contact gains
│   │                              addresses: Address[]
│   ├── schema.ts                 # Remove the "Address" group from CONTACT_FIELD_GROUPS and its 5 fields
│   │                              from contactInputSchema; add addressInputSchema (type + street/city/
│   │                              state/postal_code/country) and its own field metadata for the address
│   │                              form
│   ├── format.ts                  # addressLine(contact) -> addressLine(address: Address); add
│   │                              groupAddressesByType(addresses: Address[]) -> Record<AddressType, Address[]>
│   └── api.ts                      # New: listAddresses, createAddress, updateAddress, deleteAddress,
│                                     hitting /api/v1/contacts/{id}/addresses[/{addressId}]
├── components/contacts/
│   ├── ContactForm.tsx              # Address field group removed (CONTACT_FIELD_GROUPS shrinks automatically
│   │                                  once schema.ts drops it — no direct change expected here)
│   ├── AddressList.tsx               # NEW: renders addresses grouped/labeled by type, each with edit/delete
│   ├── AddressFormDialog.tsx          # NEW: add/edit form for one address (type select + the 5 content
│   │                                  fields), used for both create and edit
│   └── DeleteContactButton.tsx        # Reference for the confirm/delete UX pattern to reuse for
│                                     per-address delete
└── app/contacts/
    ├── actions.ts                     # New: saveAddressAction (create/update), deleteAddressAction,
    │                                  following saveContactAction/deleteContactAction's shape
    └── [id]/page.tsx                   # Add <AddressList addresses={contact.addresses} contactId={contact.id} />
                                        # in place of the current single addressLine(contact) Row; add
                                        # empty state when addresses.length === 0
```

**Structure Decision**: Address management is added to the contact **detail** page
only (`[id]/page.tsx`), not the create/edit form, matching the backend's decision to
keep addresses out of `ContactCreate`/`ContactReplace`. `AddressList` +
`AddressFormDialog` are new, small, purpose-built components in
`components/contacts/`, following Constitution II rather than trying to force address
editing through the generic `CONTACT_FIELD_GROUPS`/`Field` machinery, which is
shaped for flat scalar contact fields, not a collection.

## Complexity Tracking

*No constitution violations — table intentionally omitted.*
