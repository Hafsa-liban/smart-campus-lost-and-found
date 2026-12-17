# SCRUM-43 – Admin Item Management (Jira text)

## Description
Backend API for staff and admin to manage all lost and found items, block users and read the admin log. All routes need login.

Staff + admin:
- GET /api/admin/stats – dashboard counts (lost, found, claims, users)
- GET /api/admin/lost-items?status=&keyword= – all lost items with the owner
- GET /api/admin/found-items?status=&keyword= – all found items with the owner and current location
- PATCH /api/admin/lost-items/:id/status – { status: open | found | closed }
- PATCH /api/admin/found-items/:id/status – { status: unclaimed | claimed | returned }

Admin only:
- DELETE /api/admin/lost-items/:id and /api/admin/found-items/:id
- GET /api/admin/users?keyword= – users with blocked status
- POST /api/admin/users/:id/block { reason } and POST /api/admin/users/:id/unblock
- GET /api/admin/logs?limit= – admin log, newest first (default 50, max 200)

Every change is saved together with an admin log entry (one transaction). Blocked users cannot log in, and their old token stops working straight away.

## Jira comment
I tested the SCRUM-43 Admin Item Management backend with Playwright API tests (tests/admin-item-management.spec.ts).
Result: 25/25 passed. Before my fixes, the original upload passed 22 of 25.

Covered:
- Staff and admin see the dashboard counts; every count is a number and the parts add up to the total
- Counts go up after a new lost or found report, and down after a delete; blocked users are counted
- No login or a bad token gives 401 on all 11 admin routes; a student gets 403 on all of them
- Staff gets 403 on delete, users, block, unblock and log, and nothing is changed
- Lost and found lists show items of every student with the owner's name and email, newest first; found items show the current location
- Filter by status and keyword (any letter case, also matches the description); empty result is a clean empty list
- Wrong status for the list, keyword over 100 characters and a filter given twice are rejected with 400
- % and _ in the keyword are plain text; SQL text in the keyword is plain text
- Staff closes a lost item: new status, owner sees it, same status again gives 409, log entry "close_item" with "Status: open -> closed"
- Found item set to returned is logged as close_item, other changes as edit_item; letter case and spaces in the status are accepted
- Wrong status changes: wrong status for the item type, missing or non-text status, bad ids (abc, 0, -1, 1.5) give 400; unknown item 404; broken JSON 400
- Admin deletes a fake found item and a lost item: gone from the lists and the public page, delete again gives 404, log entry with the title
- Delete a found item that has a claim, and a lost item that is linked to a claim (see bugs 1 and 2)
- Admin user list: no password hash, is_blocked is true/false, search by email (any case) or student number
- Block a student: reason saved, old token refused with "Your account has been blocked", login refused, block twice gives 409; unblock makes token and login work again, unblock twice gives 404
- Block rules: reason of at least 3 characters (max 255), admin cannot block themselves, unknown user 404, staff cannot block
- A blocked staff member loses access to the dashboard until unblocked
- Admin log: newest first, with admin name, all actions present, limit works (limit=2, huge limit capped at 200, wrong limit uses the default)
- Unknown admin routes give a JSON 404
- Final check: dashboard counts match the filtered lists

Bugs fixed during testing:
1. Deleting a found item that has a claim gave a 500 error ("Cannot delete or update a parent row: a foreign key constraint fails ... item_claims"), and showed the database error text to the user. Now the claims for that item are deleted in the same transaction and the log says "(and N claim(s))".
2. Deleting a lost item that a claim is linked to (lost_item_id) gave the same 500 error. Now the claim stays (it is about the found item) and only its link to the deleted lost report is removed.
3. A filter given twice (?status=open&status=closed or ?keyword=a&keyword=b) was silently ignored, so the list showed every item. It now gives 400 "The status filter can only be given once" (item lists and user list).

Files changed: src/services/admin.service.js, src/validators/admin.validator.js. New: scripts/create-test-accounts.js (creates the staff and admin test accounts, password Password123).

Local run: 25/25 passed on my own computer (backend on localhost, Playwright HTML report on localhost:9323, total time 4.0s, 12/17/2026 5:30 PM). Screenshot: local-run/local-run-25-passed-playwright-report.png in SCRUM-43-test-evidence.zip.

Notes (not part of this story):
- Staff can set a found item to "claimed" or back to "unclaimed" by hand, without a claim. Pending claims on that item stay pending.
- A role change is only seen after the user logs in again (the role is inside the login token).
- An admin account cannot be blocked (code returns 403), but this could not be tested with only one admin account.
- Tested on MariaDB with the schema in database/scrum43-tables.sql (item_claims has foreign keys to found_items and lost_items, like the claim backend expects). If your item_claims table has ON DELETE CASCADE, bugs 1 and 2 do not show, but the fix is still safe.
- Run locally: start the backend, run node scripts/create-test-accounts.js, then npx playwright test tests/admin-item-management.spec.ts

## Manual checks with curl (local backend, real database)
Screenshots in SCRUM-43-test-evidence.zip, folder manual-curl-checks/ (S05 was not taken):
- S01 Staff sees the dashboard counts: lost 5 (4 open, 1 closed), found 5 (3 unclaimed, 1 claimed, 1 returned), claims 4 (2 approved, 2 rejected), users 6 (1 blocked)
- S02 Staff lists all found items
- S03 A student is refused (403)
- S04 Staff changes lost item 5 from open to closed
- S06 Staff cannot delete a found item (403 "You do not have permission to do this")
- S07 Admin deletes found item 5
- S08 Admin lists users
- S09 Admin blocks the student
- S10 The student's existing token stops working ("Your account has been blocked")
- S11 The student cannot log in ("Your account has been blocked")
- S12 Admin cannot block themselves ("You cannot block yourself")
- S13 Admin unblocks the student
- S14 The log shows the actions: unblock_user, block_user, delete_item, close_item (by staff "Security Desk"), plus the claim approve/reject entries
All manual results match the Playwright results.
