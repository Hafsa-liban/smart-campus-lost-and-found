# Email notification templates (SCRUM-38)

HTML email templates for the Smart Campus Lost & Found System at OSTİM
Technical University. These are **design templates only**: nothing in this
folder sends email or connects to a backend.

| File | When it is sent | Suggested subject line |
|---|---|---|
| `claim-received.html` | A student submits a claim | Claim received: {{item_name}} ({{claim_reference}}) |
| `claim-approved.html` | Staff approve the claim | Your claim has been approved: {{item_name}} |
| `claim-rejected.html` | Staff cannot approve the claim | Update on your claim: {{claim_reference}} |
| `claim-info-required.html` | Staff need more information | More information needed for your claim: {{claim_reference}} |

Each file also contains its subject line in a comment at the top and in its
`<title>`.

## Placeholders

Dynamic values are written as `{{placeholder_name}}`. The backend should
replace every placeholder before sending and HTML-escape the values (for
example a student name containing `<` or `&`).

| Placeholder | Meaning | Used in |
|---|---|---|
| `{{student_name}}` | Student's full name | all |
| `{{item_name}}` | Name of the found item | all |
| `{{claim_reference}}` | Claim reference number | all |
| `{{claim_date}}` | Date the claim was submitted | received, rejected |
| `{{claim_status_url}}` | Link to the claim status page | received, approved |
| `{{item_category}}` | Item category | approved |
| `{{found_location}}` | Where the item was found | approved |
| `{{approval_date}}` | Date the claim was approved | approved |
| `{{collection_location}}` | Where to collect the item | approved |
| `{{collection_hours}}` | When the item can be collected | approved |
| `{{collection_deadline}}` | Last date to collect the item | approved |
| `{{collection_instructions}}` | Extra collection instructions (plain text) | approved |
| `{{decision_date}}` | Date of the decision | rejected |
| `{{review_note}}` | Short, polite note from the reviewer (plain text) | rejected |
| `{{report_lost_item_url}}` | Link to the Report Lost Item page | rejected |
| `{{request_date}}` | Date the information was requested | info required |
| `{{requested_information}}` | What the student needs to provide (plain text) | info required |
| `{{response_deadline}}` | Date by which the student should respond | info required |
| `{{response_url}}` | Link where the student adds the information | info required |
| `{{office_location}}` | Lost & Found office location | all (help section) |
| `{{office_hours}}` | Lost & Found office opening hours | all (help section) |
| `{{office_email}}` | Lost & Found office email address | all (help section) |

The office details, collection place and times, and links are deliberately
left as placeholders: they must come from the university, not from these
templates.

## Before using these templates in production

- **Logo:** the templates use `../images/ostim-logo.png` so they preview
  locally. Email clients cannot load relative paths, so replace it with the
  absolute URL of the hosted logo.
- **Testing:** check the final emails in real clients (for example Gmail,
  Outlook and Apple Mail) with an email testing tool.
- **Language:** the templates are in English only. Turkish versions can be
  added later to match the website's language switcher.

## Design notes

- Colours: navy `#14213D`, mint `#2EC4B6`, off-white `#fcf7f7`, matching the
  website.
- Built with tables and inline styles for email-client compatibility; a small
  `<style>` block only adds the mobile layout (single column, full-width button).
- Maximum width 600px; tested at desktop and 375px mobile widths.
- No scripts, web fonts or external resources.
