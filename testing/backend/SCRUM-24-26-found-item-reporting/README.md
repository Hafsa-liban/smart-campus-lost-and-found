# SCRUM-24 / SCRUM-26 – Found Items Backend + Test Found Item Reporting

**Type:** Backend

**Result:** 66/66 passed (22 tests × 3 browsers). SCRUM-26: frontend 10/10 (see SCRUM-23) + backend 22/22.

- `test/found-items.spec.ts` – Playwright API tests
- `code/` – backend with the fixes made during testing
- `database/` – SQL for the found_items table
- `SCRUM-24-jira.md`, `SCRUM-26-jira.md` – Jira text
- `evidence/` – Playwright report

**Run:** Start `code/` on port 5001, then `npx playwright test backend/SCRUM-24-26-found-item-reporting`
