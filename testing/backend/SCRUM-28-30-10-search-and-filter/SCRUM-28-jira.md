# SCRUM-28 – Search and Filter Backend (Jira text)

## Description
Backend API for searching lost and found items. No login is needed. Runs in the same backend as lost items (SCRUM-20) and found items (SCRUM-24).

Endpoints:
- GET /api/search – search open lost items AND open found items (returns `lost`, `found`, `count`)
- GET /api/search/lost – search open lost items only (returns `items`, `count`)
- GET /api/search/found – search open found items only (returns `items`, `count`)

Filters (all optional, each given once):
- keyword – part of the item name or description, not case sensitive (max 100 chars)
- category_id – category number from GET /api/categories
- location – part of the location, not case sensitive (max 150 chars)
- date_from / date_to – YYYY-MM-DD; date_to includes the whole day

Results: newest first, max 100 per list, with category name. `%` and `_` are searched as normal characters.

## Jira comment
Tested the SCRUM-28 Search and Filter backend with Playwright API tests (tests/search-filter.spec.ts).
Result: 22 tests x 3 browsers (Chromium, Firefox, WebKit) = 66/66 passed. The SCRUM-20 lost item and SCRUM-24 found item tests also still pass on the same backend (120/120).
Before the fixes, the original upload failed 9 of 22 tests.

Covered:
- Search all / lost only / found only by keyword (no login needed)
- Keyword is not case sensitive and also matches the description
- Filter by category, location (partial), date range (end date inclusive, same-day range)
- All filters together
- Sorted newest first, category name shown, user_id not exposed
- % and _ treated as plain text; SQL injection text treated as plain text
- No results (200 with empty lists), unknown category (200, empty), no filters (200)
- Validation errors (400): invalid category (abc, 0, -1, 1.5, 1e0, 0x2, too large), invalid dates, date_from after date_to, keyword/location too long, same filter given twice
- Regression: category_id = true rejected, very large item id rejected (lost and found)

Bugs fixed during testing:
- Found item search always returned nothing. It filtered on status 'unclaimed', but found_items.status only has 'open', 'matched', 'closed'. Changed to 'open'.
- category_id like "1e0", "0x2" or a huge number was accepted as a category. Now digits only.
- A filter given twice (?keyword=a&keyword=b) was silently ignored and returned every item. Now returns 400 "Each filter can only be given once".
- The SCRUM-24 fixes were missing from this code and are added back: category_id = true accepted as category 1, very large item ids not rejected, and the clear "port already in use" message on server start.

Browser test (tests/search-filter-browser.spec.ts):
The same 22 cases were also run in a real browser. Each test opens the API URL in the browser (like typing it in the address bar), checks the status and JSON, and saves a screenshot. Result on Chromium: 22/22 passed, 33 screenshots (evidence zip, folder browser-screenshots). Firefox and WebKit were not run in this browser test because those browsers could not be downloaded in the test environment; run locally with `npx playwright test tests/search-filter-browser.spec.ts`.

No database change is needed for SCRUM-28 (uses the SCRUM-20 and SCRUM-24 tables).
