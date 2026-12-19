# SCRUM-43 Admin Item Management - fixed backend

Copy these files over your backend folder (keep your own `.env` and `node_modules`).

Changed files (see CHANGES.diff):
- src/services/admin.service.js - deleting an item that has claims no longer fails with a 500 error
- src/validators/admin.validator.js - a filter given twice (?status=a&status=b) now gives 400 instead of being ignored
- scripts/create-test-accounts.js - NEW: creates the staff and admin accounts the Playwright tests log in with

database/scrum43-tables.sql is the schema used for testing (only for a new, empty database;
your own database already has these tables).

Before running the tests:
    npm run dev
    node scripts/create-test-accounts.js
