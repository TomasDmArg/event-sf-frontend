# Quickstart: Duplicate Contact Detection (Frontend)

Prerequisite: `event-sf-backend` running with `feat/duplicate-detection` merged
(`GET /contacts/duplicates`, `POST /contacts/merge` live), and Challenges 1 and 2
already merged in both repos.

```bash
npm run dev
```

1. Create two contacts with the same phone number (or two very similar names, e.g.
   "Jon Smith" / "John Smith") via the normal new-contact form.
2. Visit `/contacts/duplicates` — confirm the pair appears with the correct reason
   badge(s).
3. Merge the pair — if their job titles (or other scalar fields) differ, confirm a
   conflict picker appears rather than one value silently winning.
4. Confirm the merged contact has addresses from both source contacts and a photo if
   either had one.
5. Confirm the secondary contact is gone (404 on direct navigation, absent from the
   contacts list).
6. Create a fresh, clearly distinct contact and confirm it never appears on the
   duplicates page.
7. Dismiss a flagged pair and confirm it disappears from the list for the rest of the
   session.
