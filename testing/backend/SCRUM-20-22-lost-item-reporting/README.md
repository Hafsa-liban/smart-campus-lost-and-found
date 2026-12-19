# SCRUM-20 / SCRUM-22 – Lost Items Backend + Test Lost Item Reporting

**Type:** Backend

**Result:** 54/54 passed (18 tests × Chromium, Firefox, WebKit).

- `test/lost-items.spec.ts` – Playwright API tests
- `code/` – backend with the fixes made during testing
- `database/` – SQL for the tables
- `SCRUM-20-jira.md` – Jira text
- `evidence/` – Playwright report

**Run:** Start `code/` on port 5001 (copy `.env.example` to `.env` first), then `npx playwright test backend/SCRUM-20-22-lost-item-reporting`
