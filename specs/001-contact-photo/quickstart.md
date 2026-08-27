# Quickstart: Contact Photo (Frontend)

Prerequisite: `event-sf-backend` running with its `feat/contact-photo` changes merged
(or at least the `photo` field live), and this repo's `.env.local` pointing at it.

```bash
npm run dev
```

1. Go to **New contact**, fill required fields, use the new photo control to pick a
   large source photo (e.g. a multi-megapixel phone photo), save. Confirm the
   preview and the saved avatar both look downscaled/compressed (per Clarifications,
   `PhotoInput` resizes via canvas before submit) rather than shipping the original.
2. Confirm the contact list shows a circular cropped avatar for that contact (not
   stretched, not square-cornered) — the list must render the photo directly, not a
   placeholder, since the backend now returns full photos in list responses too.
3. Open a contact with no photo — confirm it shows the existing initials circle, same
   size/shape as the photo avatar.
4. Edit the photo-having contact's phone number only (don't touch the photo control)
   and save — confirm the photo is still present afterward. This is the acceptance
   scenario most likely to regress silently if `photo` isn't threaded through
   `ContactForm`'s pre-fill/resubmit path — check it explicitly, don't assume.
5. Edit the contact again and use "remove photo" — save — confirm it falls back to
   initials.
6. Try uploading a >2 MB image and a non-image file — confirm both are rejected
   client-side with a clear message before any network request fires.
