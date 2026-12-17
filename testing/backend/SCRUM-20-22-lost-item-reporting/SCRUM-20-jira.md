# SCRUM-20 – Lost Items Backend (Jira text)

## Description
Backend API for reporting and viewing lost items.

Endpoints:
- POST /api/lost-items – report a lost item (login required)
- GET /api/lost-items/mine – list the logged-in student's lost item reports (login required)
- GET /api/lost-items/:id – get one lost item

Validation: item name 2–100 chars, existing category, location 2–150 chars, real date (YYYY-MM-DD), time HH:MM, date cannot be in the future, description max 2000 chars.

## Jira comment
Tested the SCRUM-20 Lost Items backend with Playwright API tests (tests/lost-items.spec.ts).
Result: 18 tests x 3 browsers (Chromium, Firefox, WebKit) = 54/54 passed.

Covered:
- Health check and categories list
- Report lost item: success (201), no login / fake token (401)
- Validation errors (400): empty form, short item name, unknown category, non-number category, future date, impossible date (Feb 30), invalid time
- My lost items: shows my item, another student cannot see it, no login (401)
- Get item by id: found (200), not found (404), invalid id (400)

Bug fixed during testing: category_id = true was accepted as category 1. The validator now accepts only a number or digit text. Item id check now also rejects ids that are too large.
