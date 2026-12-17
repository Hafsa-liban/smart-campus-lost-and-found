SKILL UP
Smart Campus Lost & Found System
Frontend (Login + Register) connected to the backend API

FILES
- index.html / script.js     Login page. Calls POST /api/auth/login
- register.html / register.js Create Account page. Calls POST /api/auth/register, then signs in
- home.html / home.js        Page shown after login: user details + Log Out
- config.js                  Backend address (API_BASE_URL). Default: http://localhost:5000/api
- api.js                     Shared helpers: fetch to the API, error messages, token storage
- style.css                  Styling (added: message boxes, links, user details)

HOW IT WORKS
- On successful login the backend returns { success, message, user, token }.
  The token is saved in localStorage as "lf_token" and the user as "lf_user".
- Then the browser goes to home.html. Opening index.html while signed in goes straight to home.html.
- Opening home.html while signed out sends you back to index.html.
- Log Out removes the token and user from localStorage.
- Backend errors ({ success:false, message, errors }) are shown in a red box on the page.
- If the backend is not running, the page says "Cannot reach the server...".
- For later API calls that need login, use: apiRequest("/path", { auth: true })
  This sends the header  Authorization: Bearer <token>

HOW TO RUN (Windows)
1. Start MySQL (XAMPP / MySQL service) so the lost_and_found database is available.
2. Start the backend. In a terminal inside the backend folder:
       npm install        (first time only)
       npm run dev        (or: npm start)
   You should see: Server running on http://localhost:5000
   Check it in the browser: http://localhost:5000/api/health
3. Open this frontend folder in VS Code, right-click index.html and choose
   "Open with Live Server" (or click "Go Live"). It opens at http://127.0.0.1:5500
   If the backend uses a different port, change API_BASE_URL in config.js.

TEST PLAN (manual, end to end)
Open DevTools (F12) > Network tab to see each request and response.

 #  Steps                                                         Expected result
 1  Backend running. Log in with a real seeded/registered          Goes to home.html, shows name, email,
    @ostimteknik.edu.tr account and correct password               student ID, role
 2  Application tab > Local Storage > 127.0.0.1:5500               lf_token and lf_user are present
 3  While signed in, open index.html again                         Redirects to home.html
 4  Click Log Out                                                  Back to login; lf_token/lf_user removed
 5  Open home.html directly while signed out                       Redirects to index.html
 6  Log in with a correct email and wrong password                 Red box: "Invalid email or password"
 7  Log in with an email that does not exist                       Red box: "Invalid email or password"
 8  Leave password empty / type spaces only                        Browser or page asks for email and password
 9  Register with a @gmail.com email                               Red box: "Only @ostimteknik.edu.tr email
                                                                   addresses are allowed"
10  Register with different Password and Confirm Password           Red box: "Passwords do not match."
11  Register a new @ostimteknik.edu.tr email                       Account created, goes to home.html
12  Register the same email again                                  Red box with the backend's duplicate message
13  Stop the backend (Ctrl+C), then try to log in                  Red box: "Cannot reach the server..."
14  Press Sign In and watch the button                              Shows "Signing in..." and is disabled
                                                                   until the response arrives

IMPORTANT
- Passwords are only sent to the backend; nothing is stored except the token and public user info.
- localStorage is fine for this project stage. For production, consider HttpOnly cookies.
