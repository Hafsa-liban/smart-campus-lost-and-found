# SCRUM-26 – Test Found Item Reporting (Jira text, updated)

## Description
Goal: Verify that students can report a found item and search found items correctly.

Scope:
- Found item form opens and shows all required fields
- Validation: empty form, future date, missing contact and invalid email are rejected
- Photo upload shows a preview
- Valid form is submitted and a success message is shown
- Search page lists items and filters by keyword and category
- Backend API test for /api/found-items (SCRUM-24 backend)

Tools: Playwright
- Frontend: tests/found-item.spec.ts (Chromium, backend mocked)
- Backend API: tests/found-items.spec.ts (Chromium, real backend + MySQL)

Acceptance criteria: All frontend and backend test cases pass and the Playwright report is attached.

## Jira comment
Frontend tests (tests/found-item.spec.ts): 10/10 passed on Chromium. The backend calls in these tests are mocked.

Backend API tests (tests/found-items.spec.ts) against the SCRUM-24 backend: 22/22 passed on Chromium.
Covered: report found item (201), no login / fake token (401), validation errors (400: empty form, short name, unknown category, non-number category, wrong field names, current location too long, future date, Feb 30, invalid time), "my found items" (own items only, 401 without login), get item by id (200, 404, 400 for invalid or too large id).

Bugs found and fixed in the backend during testing: category_id = true was accepted as category 1, and very large item ids were not rejected.

Open issue: the found item frontend and backend do not use the same fields yet.
- Frontend sends multipart form data with item_name, category (name), location, and loads GET /api/found-items (all items).
- Backend expects JSON with title, category_id, location_found, and has no "list all found items" route.
Because of this, the frontend tests still use a mock. A follow-up task is needed to align the frontend and backend, then the frontend tests can run without the mock.
