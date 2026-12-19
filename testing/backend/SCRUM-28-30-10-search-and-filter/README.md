# SCRUM-28 / SCRUM-30 / SCRUM-10 – Search and Filter Backend + Test Search and Filter Functionality (story: Search Lost and Found Items)

**Type:** Backend

**Result:** API 66/66 passed (22 tests × 3 browsers; 9 of 22 failed before the fixes). Browser tests: local run 44 passed.

- `test/search-filter.spec.ts` – API tests
- `test/search-filter-browser.spec.ts` – browser tests
- `code/` – latest backend (lost + found + search) with fixes
- `SCRUM-28-jira.md` – Jira text
- `evidence/` – SCRUM-30 and SCRUM-10 test reports (PDF/DOCX) and Playwright reports

**Run:** Start `code/` on port 5001, then `npx playwright test backend/SCRUM-28-30-10-search-and-filter`
