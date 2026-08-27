# Quickstart: Multiple Addresses (Frontend)

Prerequisite: `event-sf-backend` running with `feat/multi-address` merged (nested
`/api/v1/contacts/{id}/addresses` endpoints live, seeded contacts migrated).

```bash
npm run dev
```

1. Open a seeded contact's detail page — confirm its original address now shows as
   one "Home" entry under the addresses section (migrated data, not lost).
2. Add a Work address via the detail page's address form — confirm both Home and
   Work now show, grouped/labeled by type.
3. Add a second Work address — confirm it's allowed (two Work entries shown, not
   merged or rejected).
4. Edit one address's street — confirm the sibling address is untouched.
5. Delete one address — confirm only it disappears, the rest remain.
6. Create a brand-new contact — confirm its detail page shows a clear empty state for
   addresses (zero addresses is expected right after creation, since addresses are
   added after the contact exists, not during creation).
7. Try adding an address and check the type selector only offers Home/Work/Other.
