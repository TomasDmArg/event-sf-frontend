# Roast My PR Contacts Frontend Constitution

## Core Principles

### I. Ship-First Pragmatism
Optimize for a working, demoable feature within the 2-hour time box over completeness
or architectural purity. No speculative generality, no unused scaffolding, no
half-finished implementations. If it isn't needed for the current challenge or demo,
don't build it.

### II. Follow Existing Patterns
This app is config-driven and typed end-to-end from the API contract — new code MUST
extend those patterns rather than inventing new ones:

- Wire types live in `src/lib/contacts/types.ts`, named to mirror the backend's
  Pydantic schemas (`Contact` ~ `ContactRead`, `ContactInput` ~
  `ContactCreate`/`ContactReplace`).
- Client validation lives in `src/lib/contacts/schema.ts` as a Zod schema that
  mirrors the API's Pydantic validation, plus the `CONTACT_FIELD_GROUPS` metadata
  array that drives the create/edit form (`ContactForm.tsx` + `Field.tsx`) — a new
  scalar field is a new entry in that array, not a new form component.
- All backend calls are server-only (`src/lib/contacts/api.ts`, `"server-only"`
  import) and go through `apiJson`/`apiFetch` in `src/lib/apiClient.ts`. Never fetch
  the backend from a client component.
- Mutations are Next.js server actions in `src/app/contacts/actions.ts`, returning
  `FormState`/`DeleteResult` and using `revalidatePath` — not client-side fetch calls.
- Presentation helpers (formatting, derived strings) live in
  `src/lib/contacts/format.ts`, not inline in components.

### III. Every Feature Ships Through a Reviewed PR
No direct pushes to `main`. Every feature branch opens a PR against the fork's own
`main`, gets a Qodo `/review` and at least one `/improve` pass, and either applies the
suggestion or replies explaining why not, before merging.

### IV. UI Reflects the Backend's Relational Model Honestly
Where the backend models something as one-to-many (e.g. Contact → Address), the UI
MUST let the user work with that as a real collection (add/edit/remove entries
independently, grouped/labeled by type) — never flatten it back into fixed fields
(no "address 1 / address 2" inputs) just because that's simpler to build.

### V. No Backend Restarts Once Demo Data Exists
The backend's database is in-memory; treat it as ephemeral state the frontend must
tolerate (loading/error/unreachable states already exist in `ApiStatusBadge` /
`ApiErrorPanel` — reuse them) but never assume a restart happened mid-session.

### VI. Minimal Dependencies
`package.json` already covers what a 2-hour build needs: Next.js, React, Zod,
`lucide-react` for icons, Tailwind for styling. Do not add an image library, upload
widget, UI kit, or state management library unless the task genuinely cannot be done
with what's already there — a native `<input type="file">` plus `FileReader` covers
photo upload; Tailwind utilities (`rounded-full`, `aspect-square`, `object-cover`)
cover the circular avatar.

## Development Workflow

Each challenge is its own feature branch and its own PR, paired with the matching
backend branch/PR in the sibling `event-sf-backend` repo:
`feat/contact-photo` → `feat/multi-address` → `feat/duplicate-detection`. Challenge 1
is finished, reviewed, and merged (both repos) before Challenge 2 begins. Every PR
gets `/review`, then `/improve`, before merge.

## Governance

This constitution governs the hackathon build described above. Amendments are informal
given the time box — update this file directly if a principle stops fitting reality.
When a spec, plan, or task conflicts with a principle here, the principle wins unless
there's a documented reason noted in the relevant PR.

**Version**: 1.0.0 | **Ratified**: 2026-08-26 | **Last Amended**: 2026-08-26
