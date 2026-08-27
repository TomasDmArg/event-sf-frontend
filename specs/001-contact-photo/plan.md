# Implementation Plan: Contact Photo (Frontend)

**Branch**: `feat/contact-photo` | **Date**: 2026-08-26 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-contact-photo/spec.md`; backend
contract from `event-sf-backend/specs/001-contact-photo/data-model.md` (`Contact.photo:
string | null`, a `data:image/webp;base64,...` URL — always WebP, re-encoded
server-side regardless of upload format — returned by both list and detail
endpoints).

## Summary

Add a `photo` field to the wire types and form pipeline, a browser-side upload
pipeline that **downscales the image via `<canvas>` before base64-encoding it** (per
Clarifications — the backend also compresses to WebP, but the client shouldn't ship a
multi-megapixel original over the wire in the first place), with type/size validation
before any of that runs, and a shared `ContactAvatar` upgrade that renders the photo
when present and falls back to its existing initials-bubble behavior when not. The
hardest part per the challenge hints — not wiping the photo on PUT — is solved by
carrying `photo` through `ContactForm`'s existing `valueFor()`/hidden-state pattern
exactly like every other field already does.

## Technical Context

**Language/Version**: TypeScript, Next.js 16 (App Router), React 19

**Primary Dependencies**: Existing only — `zod` (schema), `lucide-react` (icons),
Tailwind (styling). No new dependency; native `<input type="file">` + the Canvas API
(`drawImage` onto a size-capped canvas, then `toDataURL("image/jpeg", quality)`)
covers downscale + base64 conversion in one step — no `FileReader` needed since
`canvas.toDataURL()` produces the data URL directly from a drawn `<img>`/bitmap.

**Storage**: None client-side beyond form state — the photo lives in the `Contact`
record returned by the API (`event-sf-backend`).

**Testing**: Jest + Testing Library (existing `__tests__/`), Playwright for e2e
(existing `e2e/`) — follow whichever pattern the nearest existing test for
`ContactForm`/`ContactAvatar` uses, if one exists; otherwise add a new test file next
to the component per the repo's existing layout convention.

**Target Platform**: Browser (Next.js SSR + client components), dev server at
`localhost:3000` against the backend at `API_BASE_URL` (`.env.local`)

**Project Type**: web-app (this repo is the frontend half of a two-repo feature)

**Performance Goals**: N/A — a single ~2 MB base64 photo in one form submission is
well within Next.js server action body limits

**Constraints**: Max original file size 2 MB, checked client-side before any
canvas work runs (fast feedback, no wasted work); accepted types image/jpeg,
image/png, image/webp, image/gif — checked via `file.type`; the image is downscaled
to a max dimension (e.g. 512px on the longest edge) via canvas before encoding,
regardless of the source image's original size; the edit form must resend the
existing `photo` value on every PUT unless the user explicitly changed or cleared it
(per FR-009 and Constitution IV's "no silent wipe" concern); the value returned by
the API is always `image/webp` (backend re-encodes), so any local preview must render
from the freshly-read file/canvas, not assume the stored format matches what was
uploaded

**Scale/Scope**: Touches `types.ts`, `schema.ts`, `ContactForm.tsx`, `ContactAvatar.tsx`,
`format.ts` (no change expected there), `actions.ts` (no change — it already passes
`parsed.data` straight through), and adds one new small upload component

## Constitution Check

- **I. Ship-First Pragmatism**: PASS — one new field end-to-end, one new small
  component (`PhotoInput`), no new page, no new route.
- **II. Follow Existing Patterns**: PASS — `photo` added to `Contact`/`ContactInput`
  in `types.ts` exactly like every other field; validated in `contactInputSchema` the
  same way `optionalText` validates other optional strings (custom refinement for the
  data-URL shape/size instead); `ContactAvatar` keeps its existing initials/hue logic
  as the fallback branch rather than being rewritten.
- **III. Reviewed PR**: N/A at plan time — enforced at merge via Qodo.
- **IV. UI Reflects Relational Model Honestly**: N/A for this feature (photo is a
  scalar field, not a one-to-many relationship) — applies to Challenge 2 instead.
- **V. No Restart Mid-Demo**: PASS — built and merged first, before demo data exists.
- **VI. Minimal Dependencies**: PASS — no new package; native File/Canvas APIs +
  Tailwind only (Canvas-based resize needs no library — `drawImage` + `toDataURL`
  covers it).

No violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-contact-photo/
├── plan.md
├── quickstart.md
└── checklists/
    └── requirements.md
```

(No `data-model.md` here — the data model is owned by the backend repo; this repo
only mirrors the `photo: string | null` shape into its TypeScript types, documented
inline in Technical Context above.)

### Source Code (repository root)

```text
src/
├── lib/contacts/
│   ├── types.ts               # Contact.photo, ContactInput photo already included via Omit<Contact, ...>
│   └── schema.ts                # contactInputSchema: add `photo` field (data-URL + size refinement);
│                                   NOT added to CONTACT_FIELD_GROUPS/CONTACT_FIELDS (those drive plain
│                                   text <Field> inputs — photo gets its own upload control, see below)
├── components/contacts/
│   ├── ContactAvatar.tsx        # extend props to accept `photo`; render <img> (rounded-full aspect-square
│   │                              object-cover) when present, else keep existing initials bubble
│   ├── ContactForm.tsx           # render the new PhotoInput above/alongside the field groups; thread its
│   │                              value into the submitted FormData under the "photo" key, and pre-fill
│   │                              from `contact.photo` via the same valueFor()-style pattern
│   └── PhotoInput.tsx            # NEW: file picker + client-side type/size validation, then draw onto
│                                   a size-capped <canvas> and toDataURL() to get a downscaled base64
│                                   JPEG -> hidden input, plus a "remove photo" control (US3)
└── app/contacts/
    ├── actions.ts                 # no change — formDataToValues/contactInputSchema already generalize
    └── [id]/edit/page.tsx, new/page.tsx  # no change — both already render <ContactForm contact=... />
```

**Structure Decision**: Everything stays inside the existing `contacts` feature
folders (`lib/contacts`, `components/contacts`), following Constitution II — no new
top-level module. `photo` is deliberately kept **out** of `CONTACT_FIELD_GROUPS`
(which drives the generic `<Field>` text/textarea renderer) because a file-upload
control isn't representable by that metadata shape; it gets one purpose-built
`PhotoInput` component instead, composed into `ContactForm` alongside the
metadata-driven fields.

## Complexity Tracking

*No constitution violations — table intentionally omitted.*
