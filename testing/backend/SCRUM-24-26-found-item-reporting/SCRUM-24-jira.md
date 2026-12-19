# SCRUM-24 – Found Items Backend (Jira text)

## Description
Backend API for reporting and viewing found items. Runs in the same backend as lost items (SCRUM-20).

Endpoints:
- POST /api/found-items – report a found item (login required)
- GET /api/found-items/mine – list the logged-in student's found item reports (login required)
- GET /api/found-items/:id – get one found item

Fields: title, category_id, description, location_found, date_found (YYYY-MM-DD), time_found (HH:MM, optional), current_location (optional, where the item is kept now).

Validation: item name 2–100 chars, existing category, location 2–150 chars, current location max 150 chars, real date, time HH:MM, date cannot be in the future, description max 2000 chars.

Database: new table found_items (scrum24-found-items-table.sql).

## Jira comment
Tested the SCRUM-24 Found Items backend with Playwright API tests (tests/found-items.spec.ts).
Result: 22 tests x 3 browsers (Chromium, Firefox, WebKit) = 66/66 passed. The SCRUM-20 lost item tests also still pass on the same backend (54/54).

Covered:
- Health check and categories list
- Report found item: success (201), without time and current location (201), no login / fake token (401)
- Validation errors (400): empty form, short item name, unknown category, non-number category, lost-item field names, current location too long, future date, impossible date (Feb 30), invalid time
- My found items: shows my item, another student cannot see it, no login (401)
- Get item by id: found (200), not found (404), invalid id (400), very large id (400)

Bugs fixed during testing:
- category_id = true was accepted as category 1 (for both found and lost items). This SCRUM-20 fix was missing from the SCRUM-24 code; it is added back.
- Item id check now rejects ids that are too large (found and lost).

Note for SCRUM-26: the found item frontend (SCRUM-23) does not match this API yet. The frontend sends multipart form data with item_name, category (name), location, and loads GET /api/found-items (all items). The backend expects JSON with title, category_id, location_found and has no "list all" route. SCRUM-26 tests still need the mock until frontend and backend use the same fields.
