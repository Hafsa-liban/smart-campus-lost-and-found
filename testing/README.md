# Smart Campus Lost & Found – Testing (Developer 4)

Work is split into **`backend/`** (API tickets) and **`frontend/`** (web page tickets). Each SCRUM ticket has **its own folder** inside. Inside each folder:
`test/` (Playwright tests), `code/` (the code that was tested, with fixes), `database/` (SQL, if any), `evidence/` (screenshots, reports), the Jira text, and its own README.

| Ticket | Name | Type | Result |
|---|---|---|---|
| [SCRUM-18](frontend/SCRUM-18-test-login-functionality) | Test Login Functionality | Frontend | Passed (screenshots + PDF) |
| [SCRUM-20, SCRUM-22](backend/SCRUM-20-22-lost-item-reporting) | Lost Items Backend + Test Lost Item Reporting | Backend | 54/54 passed |
| [SCRUM-23](frontend/SCRUM-23-found-item-frontend) | Found Item Frontend | Frontend | 10/10 passed |
| [SCRUM-24, SCRUM-26](backend/SCRUM-24-26-found-item-reporting) | Found Items Backend + Test Found Item Reporting | Backend | 66/66 passed |
| [SCRUM-27](frontend/SCRUM-27-search-page) | Search Page | Frontend | Passed |
| [SCRUM-28, SCRUM-30, SCRUM-10](backend/SCRUM-28-30-10-search-and-filter) | Search and Filter Backend + Test Search and Filter Functionality (story: Search Lost and Found Items) | Backend | 66/66 API, 44 browser passed |
| [SCRUM-32, SCRUM-33](frontend/SCRUM-32-33-homepage-and-navigation) | Homepage + Test Homepage and Navigation | Frontend | 24/24 passed |
| [SCRUM-43](backend/SCRUM-43-admin-item-management) | Admin Item Management | Backend | 25/25 passed |

## Setup

```bash
npm install
npx playwright install
```

Backend tests (SCRUM-20, 24-26, 28, 43) need the backend running on port 5001 with MySQL: go into that ticket's `code/` folder, copy `.env.example` to `.env`, fill in your own values, then `npm install && PORT=5001 npm start`. Run one ticket with `npx playwright test backend/SCRUM-20-22-lost-item-reporting` (see each folder's README).

No `.env` files or real passwords are stored here. `Password123` in the tests is a throw-away test account.
