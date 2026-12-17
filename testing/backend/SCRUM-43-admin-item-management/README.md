# SCRUM-43 – Admin Item Management

**Type:** Backend

**Result:** 25/25 passed (also 25/25 on my own computer). 22/25 before the fixes.

- `test/admin-item-management.spec.ts` – Playwright API tests
- `code/` – backend with the fixes made during testing (`CHANGES.diff` shows what changed)
- `code/scripts/create-test-accounts.js` – creates the staff and admin test accounts
- `database/scrum43-tables.sql` – SQL for the tables
- `SCRUM-43-jira.md` – Jira text
- `evidence/` – Playwright report, test screenshots, manual curl checks and the local run screenshot

**Run:** Start `code/` on port 5001 (copy `.env.example` to `.env` first), run `node scripts/create-test-accounts.js`, then `npx playwright test backend/SCRUM-43-admin-item-management`
