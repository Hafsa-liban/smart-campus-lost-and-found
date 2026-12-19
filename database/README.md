# Database – Smart Campus Lost & Found System

MySQL database for the Smart Campus Lost & Found System (Team Skill Up).

- Database name: `lost_and_found`
- MySQL 8.0.13 or newer, character set `utf8mb4` (supports Turkish letters)
- 15 tables

## How to run

Open CMD in this folder and log in to MySQL:

```
mysql -u root -p
```

Run the files in this order (later tables depend on earlier ones):

```
source SCRUM-17_users_table.sql
source SCRUM-21_lost_items_table.sql
source SCRUM-25_found_items_table.sql
source SCRUM-36_item_claims_table.sql
source SCRUM-40_email_notifications.sql
source SCRUM-44_admin_management.sql
source SCRUM-58_multilingual_support.sql
```

`SCRUM-29_search_queries.sql` only has queries, so it can be run any time after SCRUM-25.

## Files

| File | Tables | What it does |
| --- | --- | --- |
| SCRUM-17_users_table.sql | users | Students, staff and admins |
| SCRUM-21_lost_items_table.sql | categories, lost_items | Item categories and lost item posts |
| SCRUM-25_found_items_table.sql | found_items | Found item posts and where they are kept |
| SCRUM-29_search_queries.sql | – | Search by keyword, category, location and date; possible matches |
| SCRUM-36_item_claims_table.sql | item_claims | Students claim found items, staff approve or reject |
| SCRUM-40_email_notifications.sql | email_templates, item_matches, email_notifications | Email templates, lost/found matches and sent emails |
| SCRUM-44_admin_management.sql | admin_logs, blocked_users | Admin actions and blocked users |
| SCRUM-58_multilingual_support.sql | languages, user_languages, translations, category_translations, email_template_translations | English and Turkish support |

Every file includes sample data for testing.

## Test accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | 230200001@ostimteknik.edu.tr | Student123! |
| Staff | security@ostimteknik.edu.tr | Staff123! |
| Admin | admin@ostimteknik.edu.tr | Admin123! |

Passwords are stored as bcrypt hashes. These accounts are for testing only.

## Folders

- `screenshots/` – test screenshots for each SCRUM task
- `Reports/` – story reports (SCRUM-9, SCRUM-12) and the database final report

## Author

Hafsa Liban Mohamed Ali – Database
