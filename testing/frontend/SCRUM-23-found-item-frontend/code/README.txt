SKILL UP - Smart Campus Lost & Found
SCRUM-23 / SCRUM-24: Found Item frontend (report form + search page)

FILES
- found-item.html / found-item.js    Report a Found Item form. Sends POST /api/found-items
- found-items.html / found-items.js  Search Found Items page. Loads GET /api/found-items and filters
                                      by keyword, category, location and date
- config.js                          Backend address. Default: http://localhost:5001/api
- api.js                             Shared helpers (fetch, token, error/success message box)
- style.css                          Your style.css + message box, photo preview, item photo styles

HOW TO ADD TO YOUR PROJECT
Copy these files into the same frontend folder as the login pages (index.html, home.html).
The new api.js can replace the old one: it keeps all login helpers
(saveSession, getToken, getUser, clearSession) and adds photo upload support.
style.css is your SCRUM-23 style.css with extra styles added at the bottom.

WHAT THE FORM SENDS (multipart/form-data, because of the photo)
  item_name      required
  category       required (Electronics, Documents, Clothing, Keys, Bags, Other)
  description
  date_found     required, YYYY-MM-DD, not in the future
  time_found     HH:MM
  location       required
  finder_name    required
  phone          phone or email is required
  email
  student_id
  extra_details
  image          optional file (jpg/png/webp, max 5 MB)
Header: Authorization: Bearer <token> (if the user is logged in)

WHAT THE BACKEND SHOULD ANSWER
  POST /api/found-items  ->  201 { "success": true, "message": "...", "item": {...} }
  GET  /api/found-items  ->  200 { "success": true, "items": [ {item_name, category, location,
                                   date_found, description, image_url, ...} ] }
  Errors: { "success": false, "message": "...", "errors": ["..."] }
If the backend has no /api/found-items route yet, the page shows:
  "The backend has no route for POST /api/found-items yet (404)."

HOW TO RUN
1. Start MySQL and the backend (npm run dev). Check http://localhost:5001/api/health
2. Open the folder in VS Code, right-click found-item.html > "Open with Live Server".

TEST PLAN (SCRUM-26)
 #  Steps                                              Expected result
 1  Submit empty form                                  Red box lists all required fields
 2  Date found = tomorrow                              "Date found cannot be in the future."
 3  No phone and no email                              "Please enter a phone number or email address."
 4  Email "abc"                                        "Please enter a valid email address."
 5  Photo larger than 5 MB                             "The photo must be smaller than 5 MB."
 6  Choose a photo                                     Small preview appears under the field
 7  Logged in user opens the form                      Name, email, student ID filled in
 8  Fill valid form, submit (backend running)          Green success box, form is cleared
 9  Backend stopped, submit                            "Cannot reach the server..."
10  Open found-items.html                              Cards of found items appear
11  Search "wallet" / pick a category / location       Only matching cards remain
12  Press Reset on search page                         All items shown again
