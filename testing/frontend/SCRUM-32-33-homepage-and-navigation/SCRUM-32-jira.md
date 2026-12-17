# SCRUM-32 – Homepage with English / Turkish language support (Jira text)

## Description
New homepage (home.html) for Smart Campus Lost & Found with a language selector (English / Türkçe).
Files: home.html, i18n.js, style.css, images/ (campus.webp, ostim-logo.png). No backend needed.

- English is the default. The chosen language is saved in the browser (localStorage) and stays after refresh and on new tabs.
- All page text, the page title, search placeholder, image alt text and aria-labels are translated.
- Hero search box sends the typed words to search.html?q=... (Enter or the Search button, max 100 characters).
- Responsive: desktop, laptop, tablet and phone (down to 320px).

## Jira comment
I tested the SCRUM-32 homepage and language support with Playwright browser tests (tests/homepage-language.spec.ts).
Result: 24/24 passed on Chromium. Before my fix, the original upload passed 23 of 24.

Covered:
- Page loads in English with no console errors; logo and campus image load
- Switch to Turkish translates every text, the page title, placeholder, image alt, aria-labels and html lang="tr"
- No translation key is missing or shown as raw text; switching back to English restores the original text exactly
- Language is saved after refresh and kept in a new tab
- Wrong saved value (e.g. "de") falls back to English; page still works when browser storage is blocked
- i18n helper: t(), setLanguage(), getLanguage(), unknown key, unsupported language ignored, "languagechange" event
- Hero search: Enter and button, Turkish letters and "&" sent correctly in ?q=, 100 character limit, label for screen readers, empty search
- Navigation links, Report Lost / Report Found / View All buttons, and links still correct after switching to Turkish
- How It Works steps and the empty "Recently Reported Items" message
- Keyboard: Tab reaches the language selector (visible focus) and search box
- Responsive at 1440, 1024, 768, 390 and 320px in English and Turkish: no side scrolling, search and language selector visible (screenshots)
- Phone layout: menu in 2 columns, steps stacked, tap targets large enough
- Colour contrast of all text checked: all pass WCAG AA

Bug fixed during testing:
- When the homepage was open in two tabs and I changed the language in one tab, the other tab stayed in the old language until refresh. Added a "storage" listener in i18n.js so other open tabs update straight away.

Notes (not part of this story):
- search.html (SCRUM-27) does not read ?q= yet, so the words typed on the homepage are not filled in on the search page. Needs a small change in search.js.
- search.html, lost-item.html, found-item.html and index.html are not translated yet (they need data-i18n attributes and keys in i18n.js).
- "Recently Reported Items" always shows the empty message; it is not connected to the backend yet.
- Firefox and WebKit not run in my environment; run locally with npx playwright test tests/homepage-language.spec.ts --workers=1
