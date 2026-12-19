/* =====================================================
   Smart Campus Lost & Found - Item categories (shared)

   Loads the categories from the backend:
     GET /api/categories   with the header Accept-Language: en | tr
   Each category has:
     id    - sent to the backend as category_id
     name  - English stored value (used in data and in filters)
     label - text to show, in the requested language
   The response may be a JSON array or an object { data: [...] }.

   If the request fails (no backend, offline, unexpected data), or the
   page is opened from disk (file://) without a server address, the
   confirmed list below is used and the labels come from i18n.js
   ("category.<name>" keys), so the dropdowns keep working.

   How to use:
   - Load this file after i18n.js and before the page's own script.
   - Mark a dropdown with data-category-select="id" (option value =
     category id, for forms sent to the backend as category_id) or
     data-category-select="name" (option value = English name, for
     filters over stored data). Options with the value "" or "all"
     (placeholder, "All categories") are kept. The chosen category
     stays selected when the list or the language changes.
   - After a list arrives, "categorieschange" is dispatched on document;
     pages that show category labels re-render on it.
   - Server address: same origin by default. To call another server,
     set window.SMART_CAMPUS_API_BASE (e.g. "https://api.example.edu")
     before this file is loaded.
   ===================================================== */

(function () {
    "use strict";

    /* Confirmed backend categories, used when the API cannot be reached */
    var FALLBACK = [
        { id: 1, name: "Electronics" },
        { id: 2, name: "ID / Cards" },
        { id: 3, name: "Keys" },
        { id: 4, name: "Bags" },
        { id: 5, name: "Clothing" },
        { id: 6, name: "Books / Stationery" },
        { id: 7, name: "Wallets / Money" },
        { id: 8, name: "Jewelry / Accessories" },
        { id: 9, name: "Water Bottles" },
        { id: 10, name: "Other" }
    ];

    var base = typeof window.SMART_CAMPUS_API_BASE === "string" ? window.SMART_CAMPUS_API_BASE.replace(/\/+$/, "") : "";
    var ENDPOINT = base + "/api/categories";
    var TIMEOUT_MS = 8000;

    var i18n = window.i18n;
    var loaded = {};       // language -> list from the API
    var requests = {};     // language -> pending Promise
    var current = FALLBACK.slice();
    var source = "fallback";

    function language() { return i18n ? i18n.getLanguage() : "en"; }
    function label(name) { return i18n ? i18n.valueLabel("category", name) : name; }

    // Accepts [ ... ] or { data: [ ... ] }; keeps entries with an id and a name
    function parse(json) {
        var list = Array.isArray(json) ? json : (json && Array.isArray(json.data) ? json.data : null);
        if (!list) { return null; }
        var out = [];
        list.forEach(function (c) {
            if (!c || c.id === undefined || c.id === null || c.id === "" || typeof c.name !== "string" || !c.name) { return; }
            out.push({ id: c.id, name: c.name, label: typeof c.label === "string" && c.label ? c.label : c.name });
        });
        return out.length ? out : null;
    }

    // The backend label becomes the "category.<name>" translation for that language
    function register(lang, list) {
        if (!i18n || !i18n.addTranslations) { return; }
        var labels = {}, english = {};
        list.forEach(function (c) {
            var key = "category." + c.name;
            labels[key] = c.label;
            if (!i18n.hasKey(key)) { english[key] = c.name; }   // unknown name: valueLabel needs an English entry
        });
        if (lang !== "en") { i18n.addTranslations("en", english); }
        i18n.addTranslations(lang, labels);
    }

    function request(lang) {
        if (loaded[lang]) { return Promise.resolve(loaded[lang]); }
        if (requests[lang]) { return requests[lang]; }
        if (typeof fetch !== "function") { return Promise.reject(new Error("fetch is not available")); }
        // Page opened from disk (file://) with no server address set: there is no API to ask
        if (!base && location.protocol === "file:") { return Promise.reject(new Error("no server")); }
        var controller = typeof AbortController === "function" ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, TIMEOUT_MS) : null;
        var options = { headers: { "Accept": "application/json", "Accept-Language": lang } };
        if (controller) { options.signal = controller.signal; }
        requests[lang] = fetch(ENDPOINT, options)
            .then(function (response) {
                if (!response.ok) { throw new Error("HTTP " + response.status); }
                return response.json();
            })
            .then(function (json) {
                var list = parse(json);
                if (!list) { throw new Error("Unexpected category data"); }
                register(lang, list);
                loaded[lang] = list;
                return list;
            })
            .then(function (list) { clearTimeout(timer); delete requests[lang]; return list; },
                  function (error) { clearTimeout(timer); delete requests[lang]; throw error; });
        return requests[lang];
    }

    function findBy(field, value) {
        for (var i = 0; i < current.length; i++) {
            if (String(current[i][field]) === String(value)) { return current[i]; }
        }
        return null;
    }

    // Rebuilds the category options of one dropdown, keeping the selection
    function fill(select) {
        var mode = select.getAttribute("data-category-select") === "id" ? "id" : "name";
        var chosen = select.options[select.selectedIndex];
        var chosenValue = select.value;
        var chosenName = chosen ? chosen.getAttribute("data-name") : null;

        Array.prototype.slice.call(select.options).forEach(function (option) {
            if (option.value !== "" && option.value !== "all") { select.removeChild(option); }
        });
        current.forEach(function (c) {
            var option = document.createElement("option");
            option.value = String(mode === "id" ? c.id : c.name);
            option.textContent = label(c.name);
            option.setAttribute("data-name", c.name);
            option.setAttribute("data-id", String(c.id));
            select.appendChild(option);
        });

        var match = findBy(mode, chosenValue) || (chosenName ? findBy("name", chosenName) : null);
        if (match) { select.value = String(mode === "id" ? match.id : match.name); }
        else if (chosenValue === "" || chosenValue === "all") { select.value = chosenValue; }
    }

    function refresh() {
        document.querySelectorAll("select[data-category-select]").forEach(fill);
    }

    // Loads the list for the chosen language; the fallback stays if the request fails
    function load() {
        var lang = language();
        return request(lang).then(function (list) {
            if (lang !== language()) { return; }   // the language changed while loading
            current = list;
            source = "api";
            refresh();
            document.dispatchEvent(new CustomEvent("categorieschange", { detail: { source: source, language: lang } }));
        }, function () {
            /* No backend or unexpected data: keep the current list (fallback or an
               earlier API list) with the labels from i18n.js. */
        });
    }

    window.campusCategories = {
        // [{ id, name, label }] in the chosen language
        list: function () { return current.map(function (c) { return { id: c.id, name: c.name, label: label(c.name) }; }); },
        names: function () { return current.map(function (c) { return c.name; }); },
        label: label,
        idForName: function (name) { var c = findBy("name", name); return c ? c.id : null; },
        nameForId: function (id) { var c = findBy("id", id); return c ? c.name : null; },
        source: function () { return source; },   // "api" or "fallback"
        fill: fill,
        refresh: refresh,
        ready: null
    };

    // Fill the dropdowns at once with the fallback list, then ask the backend
    refresh();
    window.campusCategories.ready = load();

    document.addEventListener("languagechange", function () {
        refresh();          // labels in the new language straight away
        load();             // then the backend labels for that language
    });
})();
