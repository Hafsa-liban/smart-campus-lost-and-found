/* =====================================================
   Item Claim and Verification Interface (SCRUM-34)
   Frontend only: no backend, no API calls, nothing is saved.
   Language (SCRUM-56): visible text comes from i18n.js (keys "claim.*").
   Stored values (categories, statuses, sample item data and the
   questions saved with each answer) stay in English.
   ===================================================== */

(function () {
    "use strict";

    /* ---------------- Language helpers (i18n.js) ---------------- */
    var i18n = window.i18n;
    function tr(key, params) { return i18n ? i18n.t(key, params) : key; }
    function valueText(group, value) { return i18n ? i18n.valueLabel(group, value) : value; }

    /* -----------------------------------------------------
       SAMPLE DATA - FOR DEMONSTRATION ONLY
       Replace with items loaded from the backend later.
       photo: path to a sample photo (see images/claim-items/CREDITS.md),
       or null to show the category icon. photoAlt describes the photo;
       photoLabel overrides the "Sample photo" tag (e.g. for an illustration).
       ----------------------------------------------------- */
    var SAMPLE_ITEMS = [
        { id: "DEMO-F101", name: "Black Leather Wallet", category: "Other", status: "Found",
          location: "Library, 2nd floor reading room", date: "2026-12-08",
          description: "Found under a study desk near the windows.",
          photo: "images/claim-items/black-leather-wallet.jpg",
          photoAlt: "Sample photo: a folded black leather wallet on a white table" },
        { id: "DEMO-F102", name: "Wireless Earbuds Case", category: "Electronics", status: "Found",
          location: "Engineering Faculty, Room B204", date: "2026-12-10",
          description: "Small charging case left on a lecture seat.",
          photo: "images/claim-items/wireless-earbuds.jpg",
          photoAlt: "Sample photo: two black wireless earbuds in front of their open charging case" },
        { id: "DEMO-F103", name: "Student ID Card", category: "ID / Cards", status: "Found",
          location: "Main Cafeteria", date: "2026-12-11",
          description: "Handed in at the cafeteria cash desk.",
          photo: "images/claim-items/student-id-card.jpg",  // generic illustration, not a real ID
          photoAlt: "Sample illustration: a generic student ID card with a silhouette portrait, marked SAMPLE - NOT VALID",
          photoLabel: "Sample illustration" },
        { id: "DEMO-F104", name: "Black Backpack", category: "Bags", status: "Found",
          location: "Main Building entrance", date: "2026-12-05",
          description: "Left next to the entrance benches.",
          photo: "images/claim-items/black-backpack.jpg",
          photoAlt: "Sample photo: a black backpack lying on grass with headphones resting on it" },
        { id: "DEMO-F105", name: "Set of Keys", category: "Keys", status: "Found",
          location: "Car park B", date: "2026-12-12",
          description: "Keys on a ring, found near the barrier.",
          photo: "images/claim-items/set-of-keys.jpg",
          photoAlt: "Sample photo: a set of keys with a car key fob and a black and red leather key strap" },
        { id: "DEMO-F106", name: "Grey Hoodie", category: "Clothing", status: "Found",
          location: "Sports Hall changing room", date: "2026-12-09",
          description: "Left on a bench after evening training.",
          photo: "images/claim-items/grey-hoodie.jpg",  // AI-generated product-style image
          photoAlt: "Sample photo (AI-generated): a plain grey hoodie with drawstrings and a front pocket, folded neatly on a white background" },
        { id: "DEMO-F107", name: "Laptop Charger", category: "Electronics", status: "Found",
          location: "Computer Lab D101", date: "2026-12-13",
          description: "Still plugged into a wall socket after class.",
          photo: "images/claim-items/laptop-charger.jpg",
          photoAlt: "Sample photo: a black laptop charger with its power cable on a grey floor" },
        { id: "DEMO-L201", name: "Silver Laptop", category: "Electronics", status: "Lost",
          location: "Library, ground floor", date: "2026-12-07",
          description: "Reported lost by a student. Not yet found.",
          photo: "images/claim-items/silver-laptop.jpg",
          photoAlt: "Sample photo: a closed silver laptop covered in colourful stickers on a round table" },
        { id: "DEMO-L202", name: "Prescription Glasses", category: "Other", status: "Lost",
          location: "Lecture Hall A", date: "2026-12-06",
          description: "Reported lost by a student. Not yet found.",
          photo: "images/claim-items/prescription-glasses.jpg",
          photoAlt: "Sample photo: a pair of thin black metal-framed prescription glasses" }
    ];

    /* Ownership questions per category (keyed by the English category name).
       Categories without their own set use "Other".
       Answers are only collected here; checking them against the real item
       details must happen on the backend. */
    var VERIFICATION_QUESTIONS = {
        Electronics: [
            { key: "brand", label: "Brand and model" },
            { key: "colour", label: "Colour, case or cover" },
            { key: "marks", label: "Unique marks, stickers, scratches or engravings", long: true },
            { key: "secret", label: "Something only the owner would know", hint: "For example the lock-screen picture or the device name.", long: true }
        ],
        "ID / Cards": [
            { key: "nameOnDocument", label: "Full name printed on the document" },
            { key: "department", label: "Faculty or department shown on it" },
            { key: "holder", label: "Card holder, cover or any damage", long: true }
        ],
        Clothing: [
            { key: "brand", label: "Brand" },
            { key: "size", label: "Size" },
            { key: "colour", label: "Colour and pattern" },
            { key: "marks", label: "Unique marks, stains, repairs or name labels", long: true }
        ],
        Keys: [
            { key: "count", label: "How many keys, and what are they for?" },
            { key: "keyring", label: "Keyring, tag or keychain description", long: true },
            { key: "marks", label: "Colours, labels or other identifying details", long: true }
        ],
        Bags: [
            { key: "brand", label: "Brand" },
            { key: "colour", label: "Colour and material" },
            { key: "contents", label: "Some items that were inside", long: true },
            { key: "marks", label: "Unique marks, badges, keychains or damage", long: true }
        ],
        "Books / Stationery": [
            { key: "title", label: "Title, subject or type of item", hint: "For example a course book, notebook or pencil case." },
            { key: "name", label: "Name or course written on it" },
            { key: "marks", label: "Notes, highlights, stickers or damage", long: true }
        ],
        "Wallets / Money": [
            { key: "colour", label: "Colour, material and brand" },
            { key: "contents", label: "Cards or documents inside", hint: "Only describe them (for example \u201clibrary card and bus card\u201d). Never enter full card numbers.", long: true },
            { key: "cash", label: "Approximate amount of cash, if any", hint: "An approximate amount is enough." },
            { key: "marks", label: "Unique marks or damage", long: true }
        ],
        "Jewelry / Accessories": [
            { key: "type", label: "Type of item", hint: "For example a ring, bracelet, watch or sunglasses." },
            { key: "material", label: "Material and colour" },
            { key: "marks", label: "Engravings, stones, clasp or other details", long: true }
        ],
        "Water Bottles": [
            { key: "brand", label: "Brand and size" },
            { key: "colour", label: "Colour and lid type" },
            { key: "marks", label: "Stickers, names, dents or scratches", long: true }
        ],
        Other: [
            { key: "brand", label: "Brand (if any)" },
            { key: "colour", label: "Colour and material" },
            { key: "contents", label: "Contents or anything attached", hint: "For a wallet, describe the cards inside. Never enter full card numbers.", long: true },
            { key: "marks", label: "Unique marks or other identifying details", long: true }
        ]
    };

    var COMMON_QUESTION = { key: "whereWhen", label: "Where and when did you last have the item?", long: true };

    /* Simple line icons used as placeholder photos (static, trusted markup) */
    var INFO_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">' +
        '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>' +
        '<path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    var CATEGORY_ICONS = {
        Electronics: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="10" width="32" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M4 38h40" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
        "ID / Cards": '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="12" width="36" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="17" cy="24" r="4.5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M26 21h10M26 27h7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
        Clothing: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 8l-11 7 5 8 4-2v19h18V21l4 2 5-8-11-7c-1 3-4 5-7 5s-6-2-7-5z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>',
        Keys: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="16" cy="18" r="8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M22 23l16 16M32 33l4-4M28 29l3-3" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
        Bags: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="14" width="28" height="28" rx="6" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M18 14v-3a6 6 0 0 1 12 0v3M16 28h16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
        "Books / Stationery": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 13c-4-3-10-4-16-3v26c6-1 12 0 16 3 4-3 10-4 16-3V10c-6-1-12 0-16 3z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 13v26" stroke="currentColor" stroke-width="2.5"/></svg>',
        "Wallets / Money": '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="14" width="34" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 14l18-7 3 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M31 27h10" stroke="currentColor" stroke-width="2.5"/><circle cx="34" cy="27" r="1.8" fill="currentColor"/></svg>',
        "Jewelry / Accessories": '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="29" r="12" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M19 11l2-4h6l2 4-5 6z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>',
        "Water Bottles": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M20 5h8v6h-8z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 11c0 3-6 5-6 10v18a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4V21c0-5-6-7-6-10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 26h20" stroke="currentColor" stroke-width="2.5"/></svg>',
        Other: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="12" width="36" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M30 25h12" stroke="currentColor" stroke-width="2.5"/><circle cx="34" cy="25" r="1.8" fill="currentColor"/></svg>'
    };

    /* ---------------- State ---------------- */
    var state = {
        selectedItem: null,
        step: 1,
        details: {},
        answers: {},
        claimedItemIds: {}      // items claimed during this visit (demo only, cleared on reload)
    };

    /* ---------------- Element references ---------------- */
    function byId(id) { return document.getElementById(id); }

    var views = {
        list: byId("claimListView"),
        wizard: byId("claimWizardView"),
        confirm: byId("claimConfirmView")
    };
    var searchInput = byId("claimSearch");
    var categorySelect = byId("claimCategory");
    var statusSelect = byId("claimStatus");
    var filtersForm = byId("claimFilters");
    var grid = byId("claimGrid");
    var emptyState = byId("claimEmpty");
    var resultsCount = byId("claimResultsCount");
    var detailsForm = byId("claimDetailsForm");
    var verifyForm = byId("claimVerifyForm");
    var reviewForm = byId("claimReviewForm");
    var questionsContainer = byId("claimQuestions");
    var explanationInput = byId("claimExplanation");
    var explanationCount = byId("claimExplanationCount");
    var confirmCheckbox = byId("claimConfirm");

    var detailFields = {
        fullName: byId("claimFullName"),
        studentId: byId("claimStudentId"),
        email: byId("claimEmail"),
        phone: byId("claimPhone"),
        explanation: explanationInput
    };

    // Translation keys for the "Your details" rows on the review step
    var DETAIL_LABELS = {
        fullName: "claim.fullName",
        studentId: "claim.studentId",
        email: "claim.email",
        phone: "claim.phone",
        explanation: "claim.review.explanation"
    };

    /* ---------------- Helpers ---------------- */
    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        if (text !== undefined) { node.textContent = text; }   // textContent: user text is never parsed as HTML
        return node;
    }

    // Date in the chosen language (en-GB or tr-TR)
    function formatDate(isoDate) {
        var options = { day: "numeric", month: "short", year: "numeric" };
        if (i18n) { return i18n.formatDate(isoDate, options); }
        return new Date(isoDate + "T00:00:00").toLocaleDateString("en-GB", options);
    }

    /* Why an item cannot be claimed. An item may set an optional
       "availability" value: "claimed", "expired", "unavailable" or
       "demo-disabled". Returns null when the item can be claimed.
       The texts are translation keys (claim.reason.<name>.button / .note). */
    var UNAVAILABLE_REASONS = {
        claimed: { button: "claim.reason.claimed.button", note: "claim.reason.claimed.note" },
        expired: { button: "claim.reason.expired.button", note: "claim.reason.expired.note" },
        unavailable: { button: "claim.reason.unavailable.button", note: "claim.reason.unavailable.note" },
        "demo-disabled": { button: "claim.reason.demo-disabled.button", note: "claim.reason.demo-disabled.note" }
    };

    function reasonText(keys) { return { button: tr(keys.button), note: tr(keys.note) }; }

    function getUnavailableReason(item) {
        if (state.claimedItemIds[item.id]) {
            return reasonText({ button: "claim.reason.completed.button", note: "claim.reason.completed.note" });
        }
        if (item.status !== "Found") {
            return reasonText({ button: "claim.reason.lost.button", note: "claim.reason.lost.note" });
        }
        var reason = UNAVAILABLE_REASONS[item.availability];
        return reason ? reasonText(reason) : null;
    }

    function isClaimable(item) {
        return getUnavailableReason(item) === null;
    }

    function createPhoto(item) {
        var photo = el("div", "claim-item-photo");
        function showIcon() {
            photo.classList.remove("claim-item-photo-real");
            photo.innerHTML = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.Other;  // static icon markup only
            photo.appendChild(el("span", "claim-photo-tag", tr("claim.sampleImage")));
        }
        if (item.photo) {
            var img = el("img");
            img.src = item.photo;
            img.alt = item.photoAlt || tr("claim.photoAltFallback", { name: item.name });
            img.width = 800;
            img.height = 600;
            img.loading = "lazy";
            img.decoding = "async";
            img.addEventListener("error", function () {
                // File missing or broken: fall back to the category icon (keep the badge)
                var badge = photo.querySelector(".claim-badge");
                showIcon();
                if (badge) { photo.appendChild(badge); }
            });
            photo.classList.add("claim-item-photo-real");
            photo.appendChild(img);
            photo.appendChild(el("span", "claim-photo-tag",
                item.photoLabel ? valueText("claim.photoLabel", item.photoLabel) : tr("claim.samplePhoto")));
        } else {
            showIcon();
        }
        return photo;
    }

    function createBadge(item) {
        if (state.claimedItemIds[item.id]) {
            return el("span", "claim-badge claim-badge-pending", tr("claim.demoClaimBadge"));
        }
        return el("span", "claim-badge " + (item.status === "Found" ? "claim-badge-found" : "claim-badge-lost"),
            valueText("itemType", item.status));
    }

    function addMeta(list, label, value) {
        var row = el("div");
        row.appendChild(el("dt", "", label));
        row.appendChild(el("dd", "", value));
        list.appendChild(row);
    }

    /* ---------------- 1. Listing ---------------- */
    function getFilteredItems() {
        var text = searchInput.value.trim().toLowerCase();
        var category = categorySelect.value;
        var status = statusSelect.value;

        return SAMPLE_ITEMS.filter(function (item) {
            var matchesText = text === "" ||
                item.name.toLowerCase().indexOf(text) !== -1 ||
                item.location.toLowerCase().indexOf(text) !== -1 ||
                item.category.toLowerCase().indexOf(text) !== -1 ||
                // also match the category name shown in the chosen language (e.g. "Elektronik")
                valueText("category", item.category).toLocaleLowerCase("tr").indexOf(text.toLocaleLowerCase("tr")) !== -1;
            var matchesCategory = category === "all" || item.category === category;
            var matchesStatus = status === "all" || item.status === status;
            return matchesText && matchesCategory && matchesStatus;
        }).sort(function (a, b) {
            return b.date.localeCompare(a.date);   // newest first
        });
    }

    function createItemCard(item) {
        var card = el("article", "claim-item");
        card.setAttribute("data-item-id", item.id);

        var photo = createPhoto(item);
        photo.appendChild(createBadge(item));
        card.appendChild(photo);

        var body = el("div", "claim-item-body");
        body.appendChild(el("h2", "", item.name));
        body.appendChild(el("p", "claim-item-description", item.description));

        var meta = el("dl", "claim-meta");
        addMeta(meta, tr("claim.category"), valueText("category", item.category));
        addMeta(meta, tr("claim.location"), item.location);
        addMeta(meta, tr(item.status === "Found" ? "claim.foundOn" : "claim.lostOn"), formatDate(item.date));
        body.appendChild(meta);

        var footer = el("div", "claim-item-footer");
        var button = el("button", "claim-btn claim-btn-primary");
        button.type = "button";

        var reason = getUnavailableReason(item);
        footer.appendChild(button);
        if (!reason) {
            button.textContent = tr("claim.claimButton");
            button.setAttribute("aria-label", tr("claim.claimAria", { name: item.name }));
            button.addEventListener("click", function () { startClaim(item); });
        } else {
            var noteId = "claimReason-" + item.id;
            var note = el("p", "claim-item-note claim-item-reason");
            note.id = noteId;
            note.innerHTML = INFO_ICON;                    // static icon markup only
            note.appendChild(el("span", "", reason.note)); // text via textContent
            button.textContent = reason.button;
            button.disabled = true;
            button.setAttribute("aria-describedby", noteId);
            footer.appendChild(note);
        }

        body.appendChild(footer);
        card.appendChild(body);
        return card;
    }

    function renderItems() {
        var items = getFilteredItems();
        grid.textContent = "";
        items.forEach(function (item) { grid.appendChild(createItemCard(item)); });

        var claimable = items.filter(isClaimable).length;
        emptyState.hidden = items.length > 0;
        resultsCount.textContent = items.length === 0
            ? tr("claim.count.none")
            : tr("claim.count", { count: items.length, claimable: claimable });
    }

    function resetFilters() {
        filtersForm.reset();
        renderItems();
    }

    /* ---------------- Views and steps ---------------- */
    function showView(name) {
        Object.keys(views).forEach(function (key) {
            views[key].hidden = key !== name;
        });
        window.scrollTo(0, 0);
    }

    function focusHeading(container) {
        var heading = container.querySelector("h1[tabindex], h2[tabindex]");
        if (heading) { heading.focus(); }
    }

    function showStep(step) {
        state.step = step;
        [detailsForm, verifyForm, reviewForm].forEach(function (panel) {
            panel.hidden = Number(panel.getAttribute("data-panel")) !== step;
        });
        byId("claimSteps").querySelectorAll("li").forEach(function (li) {
            var number = Number(li.getAttribute("data-step"));
            li.classList.toggle("is-current", number === step);
            li.classList.toggle("is-done", number < step);
            if (number === step) { li.setAttribute("aria-current", "step"); } else { li.removeAttribute("aria-current"); }
        });
        window.scrollTo(0, 0);
        var panel = document.querySelector('.claim-step-panel[data-panel="' + step + '"]');
        focusHeading(panel);
    }

    function renderSelectedItem() {
        var item = state.selectedItem;
        var box = byId("claimSelectedItem");
        box.textContent = "";
        box.appendChild(createPhoto(item));
        var info = el("div");
        info.appendChild(el("h2", "", item.name));
        info.appendChild(el("p", "", tr("claim.selectedSummary", {
            category: valueText("category", item.category), location: item.location, date: formatDate(item.date)
        })));
        box.appendChild(info);
    }

    /* ---------------- Start / cancel a claim ---------------- */
    function clearForms() {
        detailsForm.reset();
        verifyForm.reset();
        reviewForm.reset();
        state.details = {};
        state.answers = {};
        updateExplanationCount();
        document.querySelectorAll(".claim-page [aria-invalid]").forEach(function (input) {
            input.removeAttribute("aria-invalid");
        });
        document.querySelectorAll(".claim-page .claim-error").forEach(function (p) { p.textContent = ""; });
        document.querySelectorAll(".claim-page .claim-error-summary").forEach(function (box) { box.hidden = true; });
    }

    function startClaim(item) {
        if (!isClaimable(item)) { return; }
        clearForms();
        state.selectedItem = item;
        renderSelectedItem();
        buildQuestions(item);
        byId("claimWizardTitle").textContent = tr("claim.wizardTitleItem", { name: item.name });
        showView("wizard");
        showStep(1);
    }

    function hasUnsavedInput() {
        return Array.prototype.some.call(
            document.querySelectorAll("#claimWizardView input[type=text], #claimWizardView input[type=email], #claimWizardView input[type=tel], #claimWizardView textarea"),
            function (input) { return input.value.trim() !== ""; }
        );
    }

    function backToList(askFirst) {
        if (askFirst && hasUnsavedInput() &&
            !window.confirm(tr("claim.leaveConfirm"))) {
            return;
        }
        clearForms();
        state.selectedItem = null;
        renderItems();
        showView("list");
        focusHeading(views.list);
    }

    /* ---------------- Validation ---------------- */
    var NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u;
    var STUDENT_ID_PATTERN = /^\d{5,12}$/;
    var UNIVERSITY_EMAIL_PATTERN = /^[^\s@]+@ostimteknik\.edu\.tr$/i;
    var PHONE_PATTERN = /^\+?[0-9\s()-]{10,20}$/;

    function validateDetail(name, value) {
        switch (name) {
            case "fullName":
                if (value === "") { return tr("claim.err.fullNameEmpty"); }
                if (value.length < 3 || !NAME_PATTERN.test(value)) { return tr("claim.err.fullNameInvalid"); }
                return "";
            case "studentId":
                if (value === "") { return tr("claim.err.studentIdEmpty"); }
                if (!STUDENT_ID_PATTERN.test(value)) { return tr("claim.err.studentIdInvalid"); }
                return "";
            case "email":
                if (value === "") { return tr("claim.err.emailEmpty"); }
                if (!UNIVERSITY_EMAIL_PATTERN.test(value)) { return tr("claim.err.emailInvalid"); }
                return "";
            case "phone":
                if (value === "") { return tr("claim.err.phoneEmpty"); }
                if (!PHONE_PATTERN.test(value) || value.replace(/\D/g, "").length < 10) {
                    return tr("claim.err.phoneInvalid");
                }
                return "";
            case "explanation":
                if (value === "") { return tr("claim.err.explanationEmpty"); }
                if (value.length < 20) { return tr("claim.err.explanationShort"); }
                return "";
        }
        return "";
    }

    function setFieldError(input, message) {
        var errorId = input.getAttribute("aria-describedby").split(" ").filter(function (id) {
            return /Error$/.test(id);
        })[0];
        var errorEl = byId(errorId);
        if (message) {
            input.setAttribute("aria-invalid", "true");
            errorEl.textContent = message;
        } else {
            input.removeAttribute("aria-invalid");
            errorEl.textContent = "";
        }
        refreshErrorSummary(input.form);
    }

    /* Keep an already visible summary in step with the fields that are still wrong */
    function refreshErrorSummary(form) {
        var summary = form && form.querySelector(".claim-error-summary");
        if (summary && !summary.hidden) {
            showErrorSummary(form, form.querySelectorAll('[aria-invalid="true"]').length);
        }
    }

    function showErrorSummary(form, count) {
        var summary = form.querySelector(".claim-error-summary");
        if (count === 0) {
            summary.hidden = true;
            summary.textContent = "";
            return;
        }
        summary.textContent = tr("claim.errorSummary", { count: count });
        summary.hidden = false;
    }

    /* ---------------- Step 1: details ---------------- */
    function updateExplanationCount() {
        explanationCount.textContent = String(explanationInput.value.length);
    }

    explanationInput.addEventListener("input", updateExplanationCount);

    Object.keys(detailFields).forEach(function (name) {
        var input = detailFields[name];
        // Re-check a field once the user has left it, and clear its error as soon as it is fixed
        input.addEventListener("blur", function () {
            if (input.value.trim() !== "" || input.hasAttribute("aria-invalid")) {
                setFieldError(input, validateDetail(name, input.value.trim()));
            }
        });
        input.addEventListener("input", function () {
            if (input.hasAttribute("aria-invalid") && validateDetail(name, input.value.trim()) === "") {
                setFieldError(input, "");
            }
        });
    });

    detailsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var firstInvalid = null;
        var errors = 0;

        Object.keys(detailFields).forEach(function (name) {
            var input = detailFields[name];
            var value = input.value.trim();
            var message = validateDetail(name, value);
            setFieldError(input, message);
            if (message) {
                errors++;
                if (!firstInvalid) { firstInvalid = input; }
            } else {
                state.details[name] = value;
            }
        });

        showErrorSummary(detailsForm, errors);
        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }
        showStep(2);
    });

    /* ---------------- Step 2: verification ---------------- */
    function getQuestions(item) {
        var questions = VERIFICATION_QUESTIONS[item.category] || VERIFICATION_QUESTIONS.Other;
        return questions.concat([COMMON_QUESTION]);
    }

    // Translation key of a question: claim.q.<Category>.<key>, or claim.q.common.<key> for the shared one.
    // The English label stays in data-question, so the saved answers keep the same question text.
    function questionKey(item, question) {
        if (question === COMMON_QUESTION) { return "claim.q.common." + question.key; }
        var category = VERIFICATION_QUESTIONS[item.category] ? item.category : "Other";
        return "claim.q." + category + "." + question.key;
    }

    function buildQuestions(item) {
        questionsContainer.textContent = "";
        getQuestions(item).forEach(function (question) {
            var id = "claimQ_" + question.key;
            var key = questionKey(item, question);
            var field = el("div", "claim-field" + (question.long ? " claim-field-full" : ""));

            var label = el("label", "", tr(key));
            label.setAttribute("for", id);
            field.appendChild(label);

            var input = question.long ? el("textarea") : el("input");
            if (!question.long) { input.type = "text"; }
            if (question.long) { input.rows = 3; }
            input.id = id;
            input.name = question.key;
            input.maxLength = question.long ? 400 : 100;
            input.setAttribute("data-question", question.label);
            input.setAttribute("data-question-key", key);

            var describedBy = [];
            if (question.hint) {
                var hint = el("p", "claim-hint", tr(key + ".hint"));
                hint.id = id + "Hint";
                describedBy.push(hint.id);
                field.appendChild(input);
                field.appendChild(hint);
            } else {
                field.appendChild(input);
            }
            var error = el("p", "claim-error");
            error.id = id + "Error";
            describedBy.push(error.id);
            field.appendChild(error);
            input.setAttribute("aria-describedby", describedBy.join(" "));

            input.addEventListener("input", function () {
                if (input.hasAttribute("aria-invalid") && input.value.trim().length >= 2) {
                    setFieldError(input, "");
                }
            });

            questionsContainer.appendChild(field);
        });
    }

    verifyForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var inputs = questionsContainer.querySelectorAll("input, textarea");
        var firstInvalid = null;
        var errors = 0;
        state.answers = {};

        inputs.forEach(function (input) {
            var value = input.value.trim();
            var message = value.length < 2 ? tr("claim.err.answer") : "";
            setFieldError(input, message);
            if (message) {
                errors++;
                if (!firstInvalid) { firstInvalid = input; }
            } else {
                state.answers[input.name] = { question: input.getAttribute("data-question"), answer: value };
            }
        });

        showErrorSummary(verifyForm, errors);
        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }
        buildReview();
        showStep(3);
    });

    /* ---------------- Step 3: review ---------------- */
    function reviewSection(title, rows, editStep) {
        var section = el("section", "claim-review-section");
        var header = el("div", "claim-review-header");
        header.appendChild(el("h3", "", title));
        if (editStep) {
            var edit = el("button", "claim-edit-link", tr("claim.edit"));
            edit.type = "button";
            edit.setAttribute("aria-label", tr("claim.editAria." + editStep));
            edit.addEventListener("click", function () { showStep(editStep); });
            header.appendChild(edit);
        }
        section.appendChild(header);

        var list = el("dl");
        rows.forEach(function (row) {
            list.appendChild(el("dt", "", row[0]));
            list.appendChild(el("dd", "", row[1]));
        });
        section.appendChild(list);
        return section;
    }

    function buildReview() {
        var item = state.selectedItem;
        var review = byId("claimReview");
        review.textContent = "";

        review.appendChild(reviewSection(tr("claim.review.item"), [
            [tr("claim.review.item"), item.name],
            [tr("claim.category"), valueText("category", item.category)],
            [tr("claim.review.foundAt"), item.location],
            [tr("claim.foundOn"), formatDate(item.date)],
            [tr("claim.review.reference"), item.id]
        ]));

        review.appendChild(reviewSection(tr("claim.step1Label"), Object.keys(DETAIL_LABELS).map(function (name) {
            return [tr(DETAIL_LABELS[name]), state.details[name]];
        }), 1));

        review.appendChild(reviewSection(tr("claim.review.answers"), Object.keys(state.answers).map(function (key) {
            // Show the question in the chosen language; the stored answer keeps its English question text
            var input = questionsContainer.querySelector('[name="' + key + '"]');
            var labelKey = input && input.getAttribute("data-question-key");
            return [labelKey ? tr(labelKey) : state.answers[key].question, state.answers[key].answer];
        }), 2));
    }

    confirmCheckbox.addEventListener("change", function () {
        if (confirmCheckbox.checked) {
            setFieldError(confirmCheckbox, "");
            showErrorSummary(reviewForm, 0);
        }
    });

    reviewForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!confirmCheckbox.checked) {
            setFieldError(confirmCheckbox, tr("claim.err.confirm"));
            showErrorSummary(reviewForm, 1);
            confirmCheckbox.focus();
            return;
        }
        submitClaim();
    });

    /* ---------------- 5. Submit (demo) and confirmation ---------------- */
    function createDemoReference() {
        var now = new Date();
        var datePart = now.getFullYear() +
            String(now.getMonth() + 1).padStart(2, "0") +
            String(now.getDate()).padStart(2, "0");
        var random;
        if (window.crypto && window.crypto.getRandomValues) {
            random = window.crypto.getRandomValues(new Uint32Array(1))[0] % 10000;
        } else {
            random = Math.floor(Math.random() * 10000);
        }
        return "DEMO-CLM-" + datePart + "-" + String(random).padStart(4, "0");
    }

    // Text of the confirmation view (kept so it can be shown again in another language)
    var lastConfirmation = null;

    function showConfirmationText() {
        var c = lastConfirmation;
        byId("claimConfirmText").textContent = tr("claim.confirmText", { name: c.firstName, item: c.itemName });
        byId("claimSubmittedAt").textContent = c.completedAt.toLocaleString(i18n ? i18n.getLocale() : "en-GB", {
            day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
        });
    }

    function submitClaim() {
        /* BACKEND INTEGRATION POINT:
           This is where the claim (state.selectedItem.id, state.details, state.answers)
           should be sent to the backend. In this frontend demo nothing is sent or stored. */
        var item = state.selectedItem;
        var reference = createDemoReference();
        state.claimedItemIds[item.id] = reference;

        lastConfirmation = { firstName: state.details.fullName.split(/\s+/)[0], itemName: item.name, completedAt: new Date() };
        showConfirmationText();
        byId("claimReference").textContent = reference;

        clearForms();
        showView("confirm");
        focusHeading(views.confirm);
    }

    /* ---------------- Event wiring ---------------- */
    searchInput.addEventListener("input", renderItems);
    categorySelect.addEventListener("change", renderItems);
    statusSelect.addEventListener("change", renderItems);
    filtersForm.addEventListener("submit", function (event) { event.preventDefault(); });
    filtersForm.addEventListener("reset", function () {
        setTimeout(renderItems, 0);   // run after the browser has cleared the fields
    });
    byId("claimEmptyReset").addEventListener("click", resetFilters);

    byId("claimBackToList").addEventListener("click", function () { backToList(true); });
    detailsForm.querySelector('[data-action="cancel"]').addEventListener("click", function () { backToList(true); });
    verifyForm.querySelector('[data-action="back"]').addEventListener("click", function () { showStep(1); });
    reviewForm.querySelector('[data-action="back"]').addEventListener("click", function () { showStep(2); });
    byId("claimDone").addEventListener("click", function () { backToList(false); });

    /* ---------------- Language change (SCRUM-56) ----------------
       i18n.js translates the static text (data-i18n). This redraws the text that
       claim.js creates, without losing anything the user has typed. */
    function relabelQuestions(item) {
        getQuestions(item).forEach(function (question) {
            var key = questionKey(item, question);
            var label = questionsContainer.querySelector('label[for="claimQ_' + question.key + '"]');
            if (label) { label.textContent = tr(key); }
            var hint = byId("claimQ_" + question.key + "Hint");
            if (hint) { hint.textContent = tr(key + ".hint"); }
        });
    }

    // Shows the messages of fields that already have an error again, in the new language
    function refreshErrors() {
        Object.keys(detailFields).forEach(function (name) {
            var input = detailFields[name];
            if (input.hasAttribute("aria-invalid")) { setFieldError(input, validateDetail(name, input.value.trim())); }
        });
        questionsContainer.querySelectorAll('[aria-invalid="true"]').forEach(function (input) {
            setFieldError(input, tr("claim.err.answer"));
        });
        if (confirmCheckbox.hasAttribute("aria-invalid")) { setFieldError(confirmCheckbox, tr("claim.err.confirm")); }
    }

    function redrawLanguage() {
        renderItems();
        if (state.selectedItem) {
            renderSelectedItem();
            byId("claimWizardTitle").textContent = tr("claim.wizardTitleItem", { name: state.selectedItem.name });
            relabelQuestions(state.selectedItem);
            refreshErrors();
            if (state.step === 3) { buildReview(); }
        }
        if (lastConfirmation) { showConfirmationText(); }
    }
    document.addEventListener("languagechange", redrawLanguage);
    // Category labels from the backend arrived (categories.js)
    document.addEventListener("categorieschange", redrawLanguage);

    renderItems();
})();
