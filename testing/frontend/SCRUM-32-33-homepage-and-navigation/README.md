# SCRUM-32 / SCRUM-33 – Homepage + Test Homepage and Navigation

**Type:** Frontend

**Result:** 24/24 passed on Chromium (local run 48 passed). 23/24 before the fix.

- `test/homepage.spec.ts` – Playwright browser tests
- `code/` – home.html, i18n.js, style.css, images
- `SCRUM-32-jira.md` – Jira text
- `evidence/` – Playwright reports

**Run:** `FRONTEND_DIR=$PWD/frontend/SCRUM-32-33-homepage-and-navigation/code npx playwright test frontend/SCRUM-32-33-homepage-and-navigation --project=chromium`
