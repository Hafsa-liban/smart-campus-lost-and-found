/* =====================================================
   Admin Dashboard - Smart Campus Lost & Found
   Frontend demonstration only: no backend, no API calls,
   no authentication. All data below is fictional sample data.
   Stored in this browser only (localStorage), never on a server:
   - dashboard preferences (smartCampusAdminPrefs)
   - demo report-management changes (smartCampusAdminDemoReports):
     edits, statuses, review decisions, archive, notes, history, links.
   Language (SCRUM-56): visible text comes from i18n.js (keys "admin.*",
   "status.*", "category.*", "review.*"). Stored values (statuses,
   categories, review states, history entries) stay in English and are
   only translated when they are shown.
   Backend values: statuses are the backend's lowercase strings
   (lost: open/found/closed, found: unclaimed/claimed/returned,
   claims: pending/approved/rejected); users have is_blocked true/false.
   Categories come from categories.js (GET /api/categories, with a
   built-in fallback); reports store the English category name.
   Archiving is a separate flag (archived), not a status.
   ===================================================== */
(function () {
    "use strict";

    /* =====================================================
       SAMPLE DATA - FOR DEMONSTRATION ONLY
       Replace with data from the backend when it is available.
       ===================================================== */
    var IMG = "images/claim-items/";

    // is_blocked: true / false as in the backend. null = not decided: the record had a
    // status the backend does not support (legacyStatus) and must be reviewed.
    var USERS = [
        { id: "U01", name: "Ayşe Yılmaz",  email: "ayse.yilmaz@example.edu",  studentId: "220201014", reports: 3, is_blocked: false, joined: "2026-09-18" },
        { id: "U02", name: "Mehmet Kaya",  email: "mehmet.kaya@example.edu",  studentId: "210204032", reports: 2, is_blocked: false, joined: "2026-09-21" },
        { id: "U03", name: "Elif Demir",   email: "elif.demir@example.edu",   studentId: "230101007", reports: 4, is_blocked: false, joined: "2026-10-02" },
        { id: "U04", name: "Can Öztürk",   email: "can.ozturk@example.edu",   studentId: "220305021", reports: 1, is_blocked: null,  legacyStatus: "Inactive", joined: "2026-09-15" },
        { id: "U05", name: "Zeynep Arslan", email: "zeynep.arslan@example.edu", studentId: "240102003", reports: 2, is_blocked: false, joined: "2026-10-11" },
        { id: "U06", name: "Emre Şahin",   email: "emre.sahin@example.edu",   studentId: "210206045", reports: 5, is_blocked: true,  joined: "2026-09-09" },
        { id: "U07", name: "Selin Aydın",  email: "selin.aydin@example.edu",  studentId: "230208019", reports: 1, is_blocked: false, joined: "2026-10-25" },
        { id: "U08", name: "Burak Çelik",  email: "burak.celik@example.edu",  studentId: "220103028", reports: 2, is_blocked: false, joined: "2026-11-03" },
        { id: "U09", name: "Deniz Koç",    email: "deniz.koc@example.edu",    studentId: "240305011", reports: 0, is_blocked: null,  legacyStatus: "Inactive", joined: "2026-11-14" },
        { id: "U10", name: "Ali Yıldız",   email: "ali.yildiz@example.edu",   studentId: "230104036", reports: 1, is_blocked: false, joined: "2026-11-20" }
    ];

    var LOST_ITEMS = [
        { id: "LST-2026-0142", name: "Samsung Phone", category: "Electronics", location: "Engineering Faculty, Room B204", date: "2026-12-14", status: "open", reporter: "U03", description: "Black Samsung phone in a clear case, lost after a lecture." },
        { id: "LST-2026-0141", name: "Black Leather Wallet", category: "Other", location: "Library, 2nd floor reading room", date: "2026-12-13", status: "open", reporter: "U01", photo: "black-leather-wallet.jpg", description: "Folded black leather wallet with a library card inside." },
        { id: "LST-2026-0140", name: "Student ID Card", category: "ID / Cards", location: "Main Cafeteria", date: "2026-12-12", status: "open", reporter: "U05", photo: "student-id-card.jpg", photoLabel: "illustration", description: "University student ID card in a blue holder." },
        { id: "LST-2026-0139", name: "Silver Laptop", category: "Electronics", location: "Library, ground floor", date: "2026-12-11", status: "open", reporter: "U02", photo: "silver-laptop.jpg", description: "Silver laptop with several stickers on the lid." },
        { id: "LST-2026-0138", name: "Prescription Glasses", category: "Other", location: "Lecture Hall A", date: "2026-12-10", status: "open", reporter: "U07", photo: "prescription-glasses.jpg", description: "Thin black metal frames in a grey case." },
        { id: "LST-2026-0137", name: "Blue Umbrella", category: "Other", location: "Main Building entrance", date: "2026-12-09", status: "closed", reporter: "U04", description: "Folding blue umbrella. Report closed by the student." },
        { id: "LST-2026-0136", name: "Scientific Calculator", category: "Electronics", location: "Mathematics Building, Room M103", date: "2026-12-08", status: "closed", reporter: "U08", description: "Grey scientific calculator with initials on the back." },
        { id: "LST-2026-0135", name: "Wireless Earbuds", category: "Electronics", location: "Sports Hall", date: "2026-12-07", status: "open", reporter: "U03", photo: "wireless-earbuds.jpg", description: "Black wireless earbuds in a black charging case." },
        { id: "LST-2026-0134", name: "Car Keys", category: "Keys", location: "Car park A", date: "2026-12-06", status: "closed", reporter: "U06", description: "Car key with a red leather key strap." },
        { id: "LST-2026-0133", name: "Grey Hoodie", category: "Clothing", location: "Sports Hall changing room", date: "2026-12-05", status: "open", reporter: "U10", photo: "grey-hoodie.jpg", description: "Plain grey hoodie, size M." },
        { id: "LST-2026-0132", name: "Black Backpack", category: "Bags", location: "Bus stop, main gate", date: "2026-12-04", status: "closed", reporter: "U06", photo: "black-backpack.jpg", description: "Black backpack with orange zip pullers." },
        { id: "LST-2026-0131", name: "Lab Notebook", category: "Books / Stationery", location: "Chemistry Laboratory C2", date: "2026-12-02", status: "closed", reporter: "U01", description: "A4 lab notebook with a green cover." }
    ];

    // status: backend lifecycle status (unclaimed / claimed / returned). Archiving is the separate
    // "archived" flag (REPORT_DETAILS), so archived reports keep their lifecycle status.
    var FOUND_ITEMS = [
        { id: "FND-2026-0098", name: "Silver Keys", category: "Keys", location: "Car park B", date: "2026-12-14", status: "unclaimed", photo: "set-of-keys.jpg", description: "Set of silver keys with a car key fob and a leather strap." },
        { id: "FND-2026-0097", name: "Laptop Charger", category: "Electronics", location: "Computer Lab D101", date: "2026-12-13", status: "unclaimed", photo: "laptop-charger.jpg", description: "Black laptop charger left plugged into a wall socket." },
        { id: "FND-2026-0096", name: "Student ID Card", category: "ID / Cards", location: "Main Cafeteria", date: "2026-12-12", status: "unclaimed", photo: "student-id-card.jpg", photoLabel: "illustration", description: "Student ID card handed in at the cafeteria cash desk." },
        { id: "FND-2026-0095", name: "Black Leather Wallet", category: "Other", location: "Library, 2nd floor reading room", date: "2026-12-11", status: "unclaimed", photo: "black-leather-wallet.jpg", description: "Black leather wallet found under a study desk." },
        { id: "FND-2026-0094", name: "Wireless Earbuds Case", category: "Electronics", location: "Engineering Faculty, Room B204", date: "2026-12-10", status: "unclaimed", photo: "wireless-earbuds.jpg", description: "Charging case with two earbuds, left on a lecture seat." },
        { id: "FND-2026-0093", name: "Grey Hoodie", category: "Clothing", location: "Sports Hall changing room", date: "2026-12-09", status: "unclaimed", photo: "grey-hoodie.jpg", description: "Grey hoodie left on a bench after evening training." },
        { id: "FND-2026-0092", name: "Black Backpack", category: "Bags", location: "Main Building entrance", date: "2026-12-08", status: "unclaimed", photo: "black-backpack.jpg", description: "Black backpack left next to the entrance benches." },
        { id: "FND-2026-0091", name: "Samsung Phone", category: "Electronics", location: "Student Centre", date: "2026-12-07", status: "returned", description: "Samsung phone with a cracked screen protector." },
        { id: "FND-2026-0090", name: "Water Bottle", category: "Other", location: "Library, ground floor", date: "2026-12-05", status: "returned", description: "Metal water bottle. Claim approved and item returned to its owner." },
        { id: "FND-2026-0089", name: "Prescription Glasses", category: "Other", location: "Lecture Hall B", date: "2026-12-04", status: "returned", photo: "prescription-glasses.jpg", description: "Black metal-framed glasses without a case." },
        { id: "FND-2026-0088", name: "Black Umbrella", category: "Other", location: "Main Building entrance", date: "2026-12-03", status: "unclaimed", description: "Large black umbrella with a wooden handle." },
        { id: "FND-2026-0087", name: "Wool Scarf", category: "Clothing", location: "Main Cafeteria", date: "2026-12-01", status: "unclaimed", description: "Dark red wool scarf." }
    ];

    /* Extra report details (SAMPLE DATA) - the remaining fields that the lost-item and
       found-item report forms collect: approximate time, unique / additional details and
       contact information. For lost reports the contact is the reporting student (taken
       from USERS plus an optional phone number); for found reports it is the person who
       handed the item in. Empty values are shown as "Not provided", never guessed.
       Phone numbers use an unassigned range (+90 312 000 ...) on purpose.
       review: moderation decision ("pending" | "approved" | "rejected"), kept separate from
       the lifecycle status. archived: the report has been moved to the archive (never deleted).
       matchId: a lost report linked to a found report by an administrator. */
    var REPORT_DETAILS = {
        "LST-2026-0142": { time: "11:30", review: "pending", details: "Lock screen photo of a cat. Small crack in the bottom-left corner of the case." },
        "LST-2026-0141": { time: "15:00", phone: "+90 312 000 0141", details: "Contains a library card and a bus card. No cash.", matchId: "FND-2026-0095" },
        "LST-2026-0140": { time: "12:30", details: "Blue plastic holder on a grey lanyard.", matchId: "FND-2026-0096" },
        "LST-2026-0139": { review: "pending", phone: "+90 312 000 0139", details: "Stickers of a mountain and a rocket on the lid." },
        "LST-2026-0138": { time: "10:00" },
        "LST-2026-0137": {},
        "LST-2026-0136": { time: "14:15", details: "Initials “B.Ç.” scratched on the back." },
        "LST-2026-0135": { time: "09:45", details: "Small scratch on the case lid.", matchId: "FND-2026-0094" },
        "LST-2026-0134": { time: "17:30", phone: "+90 312 000 0134", details: "Red leather key strap with a small metal ring." },
        "LST-2026-0133": { time: "19:00", details: "Drawstring knotted at both ends. No logo." },
        "LST-2026-0132": { time: "08:20", details: "Orange zip pullers. A notebook and headphones inside." },
        "LST-2026-0131": {},
        "FND-2026-0098": { time: "08:10", review: "pending", details: "Handed in at the security desk next to Car park B.",
                           contact: { fullName: "Okan Polat", phone: "+90 312 000 0098" },
                           notes: [{ date: "2026-12-14T08:30", text: "Keys stored in the Lost & Found office safe (sample note)." }] },
        "FND-2026-0097": { time: "16:40", details: "The cable has a small white sticker.", contact: { fullName: "Merve Aksoy", email: "merve.aksoy@example.edu", idNumber: "230207044" } },
        "FND-2026-0096": { time: "13:10", details: "Handed in by the cafeteria cash desk.", contact: { fullName: "Hakan Er", phone: "+90 312 000 0096" }, matchId: "LST-2026-0140" },
        "FND-2026-0095": { time: "17:20", contact: { fullName: "Ece Kurt", email: "ece.kurt@example.edu", idNumber: "240104015" }, matchId: "LST-2026-0141" },
        "FND-2026-0094": { time: "12:00", details: "Small scratch on the case lid.", contact: { fullName: "Murat Tan", email: "murat.tan@example.edu" }, matchId: "LST-2026-0135" },
        "FND-2026-0093": { time: "21:15", details: "Drawstring knotted at both ends.", contact: { fullName: "Gizem Uçar", phone: "+90 312 000 0093" } },
        "FND-2026-0092": { time: "09:30", contact: { fullName: "Kerem Aslan", email: "kerem.aslan@example.edu", idNumber: "220209031" } },
        "FND-2026-0091": { contact: { fullName: "Nazlı Güneş", phone: "+90 312 000 0091" } },
        "FND-2026-0090": { archived: true },
        "FND-2026-0089": { time: "11:05", details: "Found without a case.", contact: { fullName: "Ozan Bulut", email: "ozan.bulut@example.edu" } },
        "FND-2026-0088": { contact: { fullName: "Seda Yalçın", phone: "+90 312 000 0088" } },
        "FND-2026-0087": { archived: true }
    };

    var CLAIMS = [
        { id: "CLM-20261214-0431", item: "FND-2026-0097", user: "U02", date: "2026-12-14", status: "pending",
          explanation: "I left my charger in D101 after the Thursday lab session.",
          answers: [["Brand or model", "65W charger, black"], ["Distinguishing marks", "A small white sticker on the cable"], ["Where and when did you last have it?", "Computer Lab D101, 13 December, afternoon"]] },
        { id: "CLM-20261213-0428", item: "FND-2026-0095", user: "U01", date: "2026-12-13", status: "pending",
          explanation: "My wallet went missing while I was studying on the second floor of the library.",
          answers: [["Colour and material", "Black leather, slightly worn"], ["Contents", "Library card and a bus card"], ["Where and when did you last have it?", "Library 2nd floor, around 3 pm on 11 December"]] },
        { id: "CLM-20261213-0427", item: "FND-2026-0096", user: "U05", date: "2026-12-13", status: "pending",
          explanation: "I lost my student ID card at lunch in the main cafeteria.",
          answers: [["Name on the document", "Zeynep Arslan"], ["Holder or case", "Blue plastic holder"], ["Where and when did you last have it?", "Main Cafeteria, 12 December at lunchtime"]] },
        { id: "CLM-20261212-0423", item: "FND-2026-0092", user: "U08", date: "2026-12-12", status: "pending",
          explanation: "I forgot my backpack near the entrance benches on Monday.",
          answers: [["Brand and colour", "Black, no visible brand"], ["Contents", "Notebook, pencil case and headphones"], ["Where and when did you last have it?", "Main Building entrance, 8 December morning"]] },
        { id: "CLM-20261211-0419", item: "FND-2026-0094", user: "U03", date: "2026-12-11", status: "pending",
          explanation: "These earbuds match the ones I reported lost.",
          answers: [["Brand or model", "Black wireless earbuds"], ["Distinguishing marks", "Small scratch on the case lid"], ["Where and when did you last have it?", "Room B204, 10 December"]] },
        { id: "CLM-20261210-0415", item: "FND-2026-0093", user: "U10", date: "2026-12-10", status: "pending",
          explanation: "I left my hoodie in the changing room after training.",
          answers: [["Size and brand", "Size M, no logo"], ["Distinguishing marks", "Drawstring knots at both ends"], ["Where and when did you last have it?", "Sports Hall changing room, 9 December evening"]] },
        { id: "CLM-20261209-0411", item: "FND-2026-0098", user: "U06", date: "2026-12-09", status: "rejected",
          explanation: "I lost a set of keys near the car parks.",
          answers: [["Number of keys", "Two keys"], ["Keyring or tag", "Blue plastic tag"], ["Where and when did you last have it?", "Car park A, 6 December"]] },
        { id: "CLM-20261208-0406", item: "FND-2026-0091", user: "U03", date: "2026-12-08", status: "approved",
          explanation: "This is my phone; I can describe the lock screen and case.",
          answers: [["Brand or model", "Samsung, black"], ["Distinguishing marks", "Cracked screen protector, top left corner"], ["Where and when did you last have it?", "Student Centre, 7 December"]] },
        { id: "CLM-20261206-0398", item: "FND-2026-0089", user: "U07", date: "2026-12-06", status: "approved",
          explanation: "My glasses fell out of my bag in Lecture Hall B.",
          answers: [["Frame colour", "Black metal"], ["Prescription", "Short-sighted, both lenses"], ["Where and when did you last have it?", "Lecture Hall B, 4 December"]] },
        { id: "CLM-20261205-0394", item: "FND-2026-0088", user: "U04", date: "2026-12-05", status: "pending",
          explanation: "I think this is my umbrella from the main entrance.",
          answers: [["Colour and handle", "Black with a wooden handle"], ["Distinguishing marks", "One bent spoke"], ["Where and when did you last have it?", "Main Building entrance, 3 December"]] },
        { id: "CLM-20261203-0387", item: "FND-2026-0087", user: "U09", date: "2026-12-03", status: "rejected",
          explanation: "I lost a scarf in the cafeteria.",
          answers: [["Colour and material", "Blue cotton"], ["Distinguishing marks", "None"], ["Where and when did you last have it?", "Cafeteria, late November"]] },
        { id: "CLM-20261202-0382", item: "FND-2026-0090", user: "U02", date: "2026-12-02", status: "approved",
          explanation: "My metal water bottle was left in the library.",
          answers: [["Colour", "Silver with a black lid"], ["Distinguishing marks", "Sticker of a mountain"], ["Where and when did you last have it?", "Library ground floor, 1 December"]] }
    ];

    // kind, params and ago are used to show the notification in the chosen language
    // (keys admin.notif.<kind>.title / .text and admin.ago.*); title, text and time keep the English originals.
    var NOTIFICATIONS = [
        { id: "N1", title: "New claim submitted", text: "Mehmet Kaya claimed the Laptop Charger.", time: "10 minutes ago", unread: true, target: { type: "claim", id: "CLM-20261214-0431" },
          kind: "claimSubmitted", params: { user: "Mehmet Kaya", item: "Laptop Charger" }, ago: { unit: "minutes", count: 10 } },
        { id: "N2", title: "New lost item report", text: "Samsung Phone reported lost in Room B204.", time: "1 hour ago", unread: true, target: { type: "lost", id: "LST-2026-0142" },
          kind: "lostReported", params: { item: "Samsung Phone", place: "Room B204" }, ago: { unit: "hours", count: 1 } },
        { id: "N3", title: "Found item handed in", text: "Silver Keys handed in from Car park B.", time: "3 hours ago", unread: true, target: { type: "found", id: "FND-2026-0098" },
          kind: "foundHandedIn", params: { item: "Silver Keys", place: "Car park B" }, ago: { unit: "hours", count: 3 } },
        { id: "N4", title: "Claim waiting for review", text: "Claim CLM-20261213-0428 is under review.", time: "Yesterday", unread: false, target: { type: "claim", id: "CLM-20261213-0428" },
          kind: "claimReview", params: { id: "CLM-20261213-0428" }, ago: { unit: "yesterday" } },
        { id: "N5", title: "Account status changed", text: "Emre Şahin's account was blocked.", time: "2 days ago", unread: false, target: { type: "user", id: "U06" },
          kind: "accountChanged", params: { user: "Emre Şahin" }, ago: { unit: "days", count: 2 } }
    ];

    var ACTIVITY = [
        { type: "report", title: "Lost item reported", text: "Samsung Phone · Engineering Faculty, Room B204", time: "2026-12-14T09:40" },
        { type: "report", title: "Found item handed in", text: "Silver Keys · Car park B", time: "2026-12-14T08:15" },
        { type: "claim",  title: "Claim submitted", text: "CLM-20261214-0431 · Laptop Charger · Mehmet Kaya", time: "2026-12-14T07:52" },
        { type: "claim",  title: "Claim review started", text: "CLM-20261213-0428 · Black Leather Wallet", time: "2026-12-13T16:05" },
        { type: "claim",  title: "Claim submitted", text: "CLM-20261213-0427 · Student ID Card · Zeynep Arslan", time: "2026-12-13T12:30" },
        { type: "report", title: "Found item handed in", text: "Laptop Charger · Computer Lab D101", time: "2026-12-13T11:10" },
        { type: "report", title: "Lost report linked to a found report", text: "LST-2026-0141 · Black Leather Wallet", time: "2026-12-13T10:20" },
        { type: "status", title: "Claim rejected", text: "CLM-20261209-0411 · Silver Keys", time: "2026-12-12T15:45" },
        { type: "report", title: "Lost item reported", text: "Student ID Card · Main Cafeteria", time: "2026-12-12T13:05" },
        { type: "status", title: "Item returned to owner", text: "FND-2026-0091 · Samsung Phone", time: "2026-12-11T14:30" },
        { type: "claim",  title: "Claim submitted", text: "CLM-20261211-0419 · Wireless Earbuds Case · Elif Demir", time: "2026-12-11T09:55" },
        { type: "status", title: "Account blocked", text: "Emre Şahin (210206045)", time: "2026-12-10T17:20" }
    ];

    // Monthly totals (sample). Sums match the overview cards: 128 lost, 86 found.
    // iso is used to show the month name in Turkish; month and label are the English names.
    var MONTHLY = [
        { month: "Jul", label: "July 2026", iso: "2026-07-01", lost: 18, found: 12 },
        { month: "Aug", label: "August 2026", iso: "2026-08-01", lost: 24, found: 16 },
        { month: "Sep", label: "September 2026", iso: "2026-09-01", lost: 31, found: 21 },
        { month: "Oct", label: "October 2026", iso: "2026-10-01", lost: 22, found: 15 },
        { month: "Nov", label: "November 2026", iso: "2026-11-01", lost: 19, found: 13 },
        { month: "Dec", label: "December 2026", iso: "2026-12-01", lost: 14, found: 9 }
    ];

    // English category names from categories.js (backend list, or its built-in fallback).
    // The array is updated in place when the backend list arrives (see "categorieschange").
    var CATEGORIES = window.campusCategories ? window.campusCategories.names()
        : ["Electronics", "ID / Cards", "Keys", "Bags", "Clothing", "Books / Stationery", "Wallets / Money", "Jewelry / Accessories", "Water Bottles", "Other"];
    var STATUS_TONE = {
        open: "warn", found: "info", closed: "neutral",
        unclaimed: "info", claimed: "warn", returned: "good",
        pending: "warn", approved: "good", rejected: "bad"
    };
    var OPTIONS = {
        categories: { all: "All categories", values: CATEGORIES },
        lostStatuses: { all: "All statuses", values: ["open", "found", "closed"] },
        foundStatuses: { all: "All statuses", values: ["unclaimed", "claimed", "returned"] },
        reviewStates: { all: "All decisions", values: ["pending", "approved", "rejected"], labels: { pending: "Needs review", approved: "Approved", rejected: "Rejected" } },
        claimStatuses: { all: "All statuses", values: ["pending", "approved", "rejected"] },
        // Filter values only: users are stored with is_blocked true/false
        userStatuses: { all: "All accounts", values: ["active", "blocked", "review"] }
    };
    var CATEGORY_ICON = {
        Electronics: "i-electronics", "ID / Cards": "i-id-cards", Bags: "i-bags", Keys: "i-keys", Clothing: "i-clothing",
        "Books / Stationery": "i-books", "Wallets / Money": "i-wallet", "Jewelry / Accessories": "i-jewelry", "Water Bottles": "i-bottle",
        Other: "i-other"
    };
    var SECTIONS = {
        "dashboard": "Dashboard", "lost-items": "Lost Items", "found-items": "Found Items", "claims": "Claims Management",
        "users": "Users", "reports": "Reports / Activity", "settings": "Settings"
    };
    var PREFS_KEY = "smartCampusAdminPrefs";
    var DEFAULT_PREFS = { startSection: "dashboard", pageSize: 5, compact: false, notifyLost: true, notifyFound: true, notifyClaims: true, notifyDigest: false };

    /* ---------------- Helpers ---------------- */
    function $(id) { return document.getElementById(id); }

    // Creates an element. Text is always set with textContent (never parsed as HTML).
    function h(tag, attrs, children) {
        var node = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (key) {
                var value = attrs[key];
                if (value === null || value === undefined || value === false) { return; }
                if (key === "class") { node.className = value; }
                else if (key === "text") { node.textContent = value; }
                else if (key.indexOf("on") === 0) { node.addEventListener(key.slice(2), value); }
                else { node.setAttribute(key, value === true ? "" : value); }
            });
        }
        (children || []).forEach(function (child) {
            if (child === null || child === undefined) { return; }
            node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
        });
        return node;
    }

    function icon(id, cls) {
        var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        if (cls) { svg.setAttribute("class", cls); }
        var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#" + id);
        svg.appendChild(use);
        return svg;
    }

    /* ---------------- Language (SCRUM-56) ----------------
       L("key", params) returns the text in the chosen language (i18n.js).
       Stored values are shown with valueLabel(); the data itself never changes. */
    var i18n = window.i18n;
    function L(key, params) { return i18n ? i18n.t(key, params) : key; }
    function valueLabel(group, value) { return i18n ? i18n.valueLabel(group, value) : value; }
    function catLabel(category) { return valueLabel("category", category); }
    function statusLabel(status) { return valueLabel("status", status); }
    function isEnglish() { return !i18n || i18n.getLanguage() === "en"; }

    // Dates in the chosen language: en-GB ("14 Dec 2026") or tr-TR ("14 Ara 2026")
    function formatDate(iso, custom) {
        var options = custom || { day: "numeric", month: "short", year: "numeric" };
        if (i18n) { return i18n.formatDate(iso, options); }
        return new Date(iso.length === 10 ? iso + "T00:00:00" : iso).toLocaleDateString("en-GB", options);
    }
    function formatDateTime(iso) {
        var time = i18n ? i18n.formatTime(iso) : new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
        return formatDate(iso) + ", " + time;
    }

    function pill(status) {
        if (!status) { return h("span", { class: "ad-pill ad-pill-warn", text: L("admin.status.review") }); }   // unknown status (flagged)
        return h("span", { class: "ad-pill ad-pill-" + (STATUS_TONE[status] || "neutral"), text: statusLabel(status) });
    }
    function legacyLabel(value) { return valueLabel("admin.legacy", value); }
    // Users: the backend stores is_blocked (true/false); "active"/"blocked"/"review" is only for display and filters
    function accountState(u) { return u.is_blocked === true ? "blocked" : u.is_blocked === false ? "active" : "review"; }
    var ACCOUNT_TONE = { active: "good", blocked: "bad", review: "warn" };
    function accountPill(u) { var state = accountState(u); return h("span", { class: "ad-pill ad-pill-" + ACCOUNT_TONE[state], text: L("admin.account." + state) }); }

    function thumb(item, large) {
        var box = h("span", { class: "ad-thumb" + (large ? " ad-thumb-lg" : "") });
        function showIcon() { box.textContent = ""; box.appendChild(icon(CATEGORY_ICON[item.category] || "i-other")); }
        if (item.photo) {
            var alt = item.photoLabel === "illustration" ? "admin.photo.altIllustration" : "admin.photo.alt";
            var img = h("img", { src: IMG + item.photo, alt: large ? L(alt, { name: item.name }) : "", width: 800, height: 600, loading: "lazy" });
            img.addEventListener("error", showIcon);
            box.appendChild(img);
        } else {
            showIcon();
        }
        return box;
    }

    function initials(name) {
        return name.split(" ").map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toUpperCase();
    }

    function findById(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
    function userById(id) { return findById(USERS, id); }
    function itemById(id) { return findById(LOST_ITEMS, id) || findById(FOUND_ITEMS, id); }
    function matches(text, query) { return text.toLocaleLowerCase("tr").indexOf(query) !== -1 || text.toLowerCase().indexOf(query) !== -1; }
    function norm(q) { return q.trim().toLocaleLowerCase("tr"); }

    var toastTimer;
    function toast(message) {
        var t = $("adToast");
        t.textContent = message;
        t.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { t.hidden = true; }, 3500);
    }

    /* ---------------- Preferences ---------------- */
    var prefs = loadPrefs();
    function loadPrefs() {
        try {
            var saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
            return Object.assign({}, DEFAULT_PREFS, saved);
        } catch (e) {
            return Object.assign({}, DEFAULT_PREFS);
        }
    }
    function savePrefs() {
        try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); return true; } catch (e) { return false; }
    }

    /* =====================================================
       Report data (SCRUM-52)
       ===================================================== */
    function pad2(n) { return (n < 10 ? "0" : "") + n; }
    // Local date and time as "YYYY-MM-DDTHH:MM"
    function nowStamp() {
        var d = new Date();
        return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + "T" + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
    }
    function todayIso() { return nowStamp().slice(0, 10); }
    function nextDay(iso, time) {
        var d = new Date(iso + "T00:00:00");
        d.setDate(d.getDate() + 1);
        return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + "T" + time;
    }
    function emptyContact() { return { fullName: "", phone: "", email: "", idNumber: "" }; }

    // Adds the form fields, moderation state, notes and history to every sample report.
    function seedReports() {
        function setup(item, type) {
            var d = REPORT_DETAILS[item.id] || {};
            var user = type === "lost" ? userById(item.reporter) : null;
            item.type = type;
            item.time = d.time || "";
            item.details = d.details || "";
            item.contact = user
                ? { fullName: user.name, phone: d.phone || "", email: user.email, idNumber: user.studentId }
                : Object.assign(emptyContact(), d.contact || {});
            item.review = { state: d.review || "approved", reason: "" };
            item.archived = !!d.archived;
            item.matchId = d.matchId || "";
            item.notes = (d.notes || []).map(function (n) { return { date: n.date, text: n.text }; });
            item.history = [{ date: item.date + "T" + (item.time || "09:00"), action: "Report submitted", detail: "Sample record created for the demo." }];
            if (item.review.state === "approved") { item.history.push({ date: nextDay(item.date, "09:00"), action: "Report approved", detail: "" }); }
            if (item.matchId) { item.history.push({ date: "2026-12-14T10:00", action: "Linked to a matching report", detail: "Linked to " + item.matchId + "." }); }
            if (item.archived) {
                // The "holding period" reason only fits a report that was never claimed
                item.history.push({ date: nextDay(item.date, "10:00"), action: "Moved to archive", detail: item.status === "unclaimed" ? "Not claimed within the holding period." : "" });
            }
        }
        LOST_ITEMS.forEach(function (i) { setup(i, "lost"); });
        FOUND_ITEMS.forEach(function (i) { setup(i, "found"); });
    }

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;          // same rule as the report forms
    var PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;               // same rule as the report forms
    var MAX_TEXT = 500;

    // Validation shared by the edit form and the store. Returns [{ field, message }].
    function validateReport(v, type) {
        var errors = [];
        function add(field, message) { errors.push({ field: field, message: message }); }
        if (!v.name || v.name.length < 2) { add("name", L("admin.v.nameShort")); }
        else if (v.name.length > 80) { add("name", L("admin.v.nameLong")); }
        if (CATEGORIES.indexOf(v.category) === -1 && v.category !== v.currentCategory) { add("category", L("admin.v.category")); }
        if (!v.location || v.location.length < 2) { add("location", L(type === "lost" ? "admin.v.locationLost" : "admin.v.locationFound")); }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date || "") || isNaN(new Date(v.date + "T00:00:00").getTime())) { add("date", L(type === "lost" ? "admin.v.dateLost" : "admin.v.dateFound")); }
        else if (v.date > todayIso()) { add("date", L("admin.v.dateFuture")); }
        if (v.time && !/^\d{2}:\d{2}$/.test(v.time)) { add("time", L("admin.v.time")); }
        if (v.description.length > MAX_TEXT) { add("description", L("admin.v.descriptionLong", { max: MAX_TEXT })); }
        if (v.details.length > MAX_TEXT) { add("details", L("admin.v.detailsLong", { max: MAX_TEXT })); }
        var c = v.contact;
        var anyContact = c.fullName || c.phone || c.email || c.idNumber;
        // Lost reports always need the reporter's contact. Older sample found reports have no
        // hand-in record, so the block is optional for found reports unless something is entered.
        if (type === "lost" || anyContact) {
            if (!c.fullName) { add("fullName", L("admin.v.fullName")); }
            if (!c.phone && !c.email) { add("phone", L("admin.v.contact")); }
        }
        if (c.email && !EMAIL_RE.test(c.email)) { add("email", L("admin.v.email")); }
        if (c.phone && !PHONE_RE.test(c.phone)) { add("phone", L("admin.v.phone")); }
        if (c.idNumber && c.idNumber.length > 20) { add("idNumber", L("admin.v.idLong")); }
        return errors;
    }

    /* =====================================================
       REPORT STORE - DEMO MODE
       Every change to a lost or found report goes through this object.
       In demo mode it updates the sample arrays above and keeps a copy in this
       browser's localStorage. Changes are NOT saved to a database and are NOT
       shared with other administrators or users.

       Backend integration: when a real API exists, replace the body of each
       method with the matching server call. No endpoints are assumed here.
       Each method already returns a Promise that resolves with
       { record, saved } or rejects with an Error whose message can be shown
       to the administrator, so the interface code does not need to change.
       Error messages are in the chosen language; history entries are stored
       in English (data) and translated only when shown (historyText).
       ===================================================== */
    var ReportStore = (function () {
        var KEY = "smartCampusAdminDemoReports";
        var VERSION = 2;   // 2: backend status values and categories; version 1 is converted on load
        // Version 1 stored the earlier display statuses and the "Documents" category
        var V1_STATUS = {
            lost: { "Open": "open", "Possible match": "open", "Returned": "closed", "Closed": "closed" },
            found: { "Awaiting owner": "unclaimed", "Claim pending": "unclaimed", "Returned": "returned" }
        };
        // "Archived" was used as a status. If the history shows the status it replaced, that status
        // is restored; otherwise the report's current sample status is used (Water Bottle: returned,
        // Wool Scarf: unclaimed). Only a report with neither is left without a status and flagged.
        function statusBeforeArchived(r, map) {
            var found = null;
            (r.history || []).forEach(function (e) {
                var m = /^From “([\s\S]*)” to “Archived”\.$/.exec(e.detail || "");
                if (m && own(map, m[1])) { found = map[m[1]]; }
            });
            return found;
        }
        function migrateV1(reports) {
            Object.keys(reports).forEach(function (id) {
                var r = reports[id], item = itemById(id);
                var map = item ? V1_STATUS[item.type] : null;
                if (!r || !map) { return; }
                if (r.status === "Archived") {
                    var before = (item.type === "found" ? statusBeforeArchived(r, map) : null) || (seed[id] && seed[id].status) || null;
                    r.status = before;
                    r.legacyStatus = before ? "" : "Archived";
                } else if (map[r.status]) { r.status = map[r.status]; }
                if (r.category === "Documents") { r.category = DOCUMENTS_EXCEPTIONS[id] || "ID / Cards"; }
                (r.history || []).forEach(function (e) { migrateHistoryEntry(e, map); });
            });
            return reports;
        }
        // "Documents" became "ID / Cards", except for sample reports that belong in another category
        var DOCUMENTS_EXCEPTIONS = { "LST-2026-0131": "Books / Stationery" };   // Lab Notebook
        // Status-change history from version 1. A change between two statuses that are still different
        // is rewritten with the backend values (From “unclaimed” to “returned”). A change whose values
        // merged into one backend status (Open → Possible match: both "open") or that involves a status
        // with no backend value ("Archived") would read wrongly once converted, so it is kept with its
        // original values as an earlier status change. The original sentence is always kept in v1Detail.
        function migrateHistoryEntry(e, map) {
            var m = /^From “([\s\S]*)” to “([\s\S]*)”\.$/.exec(String(e.detail || ""));
            if (!m) { return; }
            var from = own(map, m[1]) ? map[m[1]] : null, to = own(map, m[2]) ? map[m[2]] : null;
            e.v1Detail = e.detail;
            e.detail = from && to && from !== to
                ? "From “" + from + "” to “" + to + "”."
                : "Earlier status change: from “" + m[1] + "” to “" + m[2] + "”.";
        }
        function own(map, key) { return Object.prototype.hasOwnProperty.call(map, key); }
        var FIELDS = ["name", "category", "location", "date", "time", "description", "details", "contact", "status", "legacyStatus", "review", "archived", "matchId", "notes", "history"];
        var EDIT_LABELS = { name: "item name", category: "category", location: "location", date: "date", time: "approximate time", description: "description", details: "details", contact: "contact information" };
        var seed = {};
        var storageOk = true;

        function all() { return LOST_ITEMS.concat(FOUND_ITEMS); }
        function clone(v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); }
        function snapshot() {
            var map = {};
            all().forEach(function (r) {
                var copy = {};
                FIELDS.forEach(function (k) { copy[k] = clone(r[k]); });
                map[r.id] = copy;
            });
            return map;
        }
        function applySnapshot(map) {
            all().forEach(function (r) {
                var saved = map[r.id];
                if (!saved) { return; }
                FIELDS.forEach(function (k) { if (k in saved) { r[k] = clone(saved[k]); } });
            });
        }
        function persist() {
            try {
                localStorage.setItem(KEY, JSON.stringify({ version: VERSION, savedAt: nowStamp(), reports: snapshot() }));
                storageOk = true;
            } catch (e) { storageOk = false; }
            return storageOk;
        }
        function find(id) {
            var r = itemById(id);
            if (!r) { throw new Error(L("admin.e.notFound")); }
            return r;
        }
        function log(r, action, detail) { r.history.push({ date: nowStamp(), action: action, detail: detail || "" }); }
        function done(r) { return { record: r, saved: persist() }; }
        // Runs a change and always answers with a Promise (as a real API call would).
        function run(fn) {
            try { return Promise.resolve(fn()); } catch (e) { return Promise.reject(e); }
        }
        // what: "edit", "status", "approve", "reject" or "link" (key admin.e.archived.<what>)
        function notArchived(r, what) {
            if (r.archived) { throw new Error(L("admin.e.archived." + what, { id: r.id })); }
        }

        return {
            mode: "demo",
            storageKey: KEY,
            // Loads saved demo changes from this browser (if any) over the sample data.
            load: function () {
                seed = snapshot();
                try {
                    var saved = JSON.parse(localStorage.getItem(KEY) || "null");
                    if (saved && saved.version === 1 && saved.reports) {
                        applySnapshot(migrateV1(saved.reports));
                        persist();   // save again in the new format
                    } else if (saved && saved.version === VERSION && saved.reports) { applySnapshot(saved.reports); }
                } catch (e) { storageOk = false; }
                return Promise.resolve();
            },
            list: function (type) { return Promise.resolve(type === "lost" ? LOST_ITEMS : FOUND_ITEMS); },
            get: function (id) { return run(function () { return find(id); }); },
            update: function (id, values) {
                return run(function () {
                    var r = find(id);
                    notArchived(r, "edit");
                    var errors = validateReport(Object.assign({ currentCategory: r.category }, values), r.type);
                    if (errors.length) { throw new Error(errors[0].message); }
                    var changed = [];
                    Object.keys(EDIT_LABELS).forEach(function (k) {
                        if (k in values && JSON.stringify(r[k]) !== JSON.stringify(values[k])) {
                            changed.push(EDIT_LABELS[k]);
                            r[k] = clone(values[k]);
                        }
                    });
                    if (!changed.length) { return { record: r, saved: storageOk, unchanged: true }; }
                    log(r, "Report edited", "Changed: " + changed.join(", ") + ".");
                    return done(r);
                });
            },
            setStatus: function (id, status) {
                return run(function () {
                    var r = find(id);
                    notArchived(r, "status");
                    if (r.review.state === "rejected") { throw new Error(L("admin.e.rejectedStatus")); }
                    if (OPTIONS[r.type + "Statuses"].values.indexOf(status) === -1) { throw new Error(L("admin.e.invalidStatus", { status: statusLabel(status) })); }
                    if (r.status === status) { throw new Error(L("admin.e.sameStatus", { status: statusLabel(status) })); }
                    var from = r.status;
                    r.status = status;
                    r.legacyStatus = "";   // a backend status has now been chosen: the review flag is cleared
                    log(r, "Status changed", from ? "From “" + from + "” to “" + status + "”." : "Set to “" + status + "” (the original status was unknown).");
                    return done(r);
                });
            },
            approve: function (id) {
                return run(function () {
                    var r = find(id);
                    notArchived(r, "approve");
                    if (r.review.state === "approved") { throw new Error(L("admin.e.alreadyApproved")); }
                    var wasRejected = r.review.state === "rejected";
                    r.review = { state: "approved", reason: "" };
                    log(r, "Report approved", wasRejected ? "The earlier rejection was reversed." : "");
                    return done(r);
                });
            },
            reject: function (id, reason) {
                return run(function () {
                    var r = find(id);
                    reason = (reason || "").trim();
                    notArchived(r, "reject");
                    if (r.review.state === "rejected") { throw new Error(L("admin.e.alreadyRejected")); }
                    if (r.matchId) { throw new Error(L("admin.e.linkedReject", { id: r.matchId })); }
                    if (reason.length < 5) { throw new Error(L("admin.e.reasonShort")); }
                    r.review = { state: "rejected", reason: reason };
                    log(r, "Report rejected", "Reason: " + reason);
                    return done(r);
                });
            },
            archive: function (id) {
                return run(function () {
                    var r = find(id);
                    if (r.archived) { throw new Error(L("admin.e.alreadyArchived")); }
                    r.archived = true;
                    log(r, "Moved to archive", "");
                    return done(r);
                });
            },
            restore: function (id) {
                return run(function () {
                    var r = find(id);
                    if (!r.archived) { throw new Error(L("admin.e.notArchived")); }
                    r.archived = false;
                    log(r, "Restored from archive", "");
                    return done(r);
                });
            },
            addNote: function (id, text) {
                return run(function () {
                    var r = find(id);
                    text = (text || "").trim();
                    if (!text) { throw new Error(L("admin.e.noteEmpty")); }
                    if (text.length > MAX_TEXT) { throw new Error(L("admin.e.noteLong", { max: MAX_TEXT })); }
                    r.notes.push({ date: nowStamp(), text: text });
                    log(r, "Internal note added", "");
                    return done(r);
                });
            },
            link: function (lostId, foundId) {
                return run(function () {
                    var lost = find(lostId), found = find(foundId);
                    if (lost.type !== "lost" || found.type !== "found") { throw new Error(L("admin.e.linkTypes")); }
                    [lost, found].forEach(function (r) {
                        notArchived(r, "link");
                        if (r.review.state === "rejected") { throw new Error(L("admin.e.linkRejected", { id: r.id })); }
                        if (r.matchId) { throw new Error(L("admin.e.alreadyLinked", { id: r.id, other: r.matchId })); }
                    });
                    lost.matchId = found.id;
                    found.matchId = lost.id;
                    log(lost, "Linked to a matching report", "Linked to " + found.id + " (" + found.name + "). Statuses were not changed.");
                    log(found, "Linked to a matching report", "Linked to " + lost.id + " (" + lost.name + "). Statuses were not changed.");
                    return done(lost);
                });
            },
            unlink: function (id) {
                return run(function () {
                    var r = find(id);
                    if (!r.matchId) { throw new Error(L("admin.e.notLinked")); }
                    var other = itemById(r.matchId);
                    r.matchId = "";
                    log(r, "Link removed", "Removed the link to " + (other ? other.id + " (" + other.name + ")" : "the other report") + ".");
                    if (other && other.matchId === r.id) {
                        other.matchId = "";
                        log(other, "Link removed", "Removed the link to " + r.id + " (" + r.name + ").");
                    }
                    return done(r);
                });
            },
            // Discards every demo change made in this browser and restores the sample data.
            reset: function () {
                applySnapshot(seed);
                try { localStorage.removeItem(KEY); } catch (e) { /* storage unavailable: nothing saved */ }
                return Promise.resolve();
            },
            isPersistent: function () { return storageOk; }
        };
    })();

    /* =====================================================
       Tables: search, filters, pagination
       ===================================================== */
    function viewButton(label, name, onClick) {
        return h("button", { type: "button", class: "ad-view-btn", "aria-label": label + ": " + name, onclick: onClick }, [icon("i-eye"), label]);
    }
    function td(label, children, cls) { return h("td", { "data-label": label, class: cls }, children); }

    // Search a report by name, location, reference or category (English value or the name shown in the chosen language)
    function reportSearch(item, q) {
        return matches(item.name, q) || matches(item.location, q) || matches(item.id, q) || matches(item.category, q) || matches(catLabel(item.category), q);
    }

    var TABLES = {
        lost: {
            data: LOST_ITEMS, noun: "lost item",
            search: reportSearch,
            row: function (item) {
                return h("tr", null, [
                    td(L("admin.col.item"), [itemCell(item)], "ad-cell-main"),
                    td(L("admin.col.category"), [catLabel(item.category)]),
                    td(L("admin.col.location"), [item.location]),
                    td(L("admin.col.reported"), [formatDate(item.date)]),
                    td(L("admin.col.status"), [statusCell(item)]),
                    td("", [reportButton(item)], "ad-cell-actions")
                ]);
            }
        },
        found: {
            data: FOUND_ITEMS, noun: "found item",
            search: reportSearch,
            row: function (item) {
                return h("tr", null, [
                    td(L("admin.col.item"), [itemCell(item)], "ad-cell-main"),
                    td(L("admin.col.category"), [catLabel(item.category)]),
                    td(L("admin.col.foundLocation"), [item.location]),
                    td(L("admin.col.reported"), [formatDate(item.date)]),
                    td(L("admin.col.status"), [statusCell(item)]),
                    td("", [reportButton(item)], "ad-cell-actions")
                ]);
            }
        },
        claims: {
            data: CLAIMS, noun: "claim",
            search: function (c, q) {
                var item = itemById(c.item), user = userById(c.user);
                return matches(c.id, q) || matches(item.name, q) || matches(user.name, q) || matches(user.studentId, q);
            },
            row: function (c) {
                var item = itemById(c.item), user = userById(c.user);
                return h("tr", null, [
                    td(L("admin.col.reference"), [h("strong", { class: "ad-ref", text: c.id })], "ad-cell-main"),
                    td(L("admin.col.claimedItem"), [item.name]),
                    td(L("admin.col.student"), [user.name]),
                    td(L("admin.col.submitted"), [formatDate(c.date)]),
                    td(L("admin.col.status"), [pill(c.status)]),
                    td("", [viewButton(L("admin.viewClaim"), c.id, function (e) { openClaim(c, e.currentTarget); })], "ad-cell-actions")
                ]);
            }
        },
        users: {
            data: USERS, noun: "user",
            search: function (u, q) { return matches(u.name, q) || matches(u.email, q) || matches(u.studentId, q); },
            row: function (u) {
                return h("tr", null, [
                    td(L("admin.col.student"), [h("span", { class: "ad-item-cell" }, [h("span", { class: "ad-avatar", "aria-hidden": "true", text: initials(u.name) }), h("strong", { text: u.name })])], "ad-cell-main"),
                    td(L("admin.col.email"), [u.email]),
                    td(L("admin.col.studentId"), [u.studentId]),
                    td(L("admin.col.reports"), [String(u.reports)]),
                    td(L("admin.col.account"), [accountPill(u)]),
                    td("", [viewButton(L("admin.viewDetails"), u.name, function (e) { openUser(u, e.currentTarget); })], "ad-cell-actions")
                ]);
            }
        }
    };

    // Lifecycle status plus moderation, archive and link tags (text labels, never colour alone)
    function tag(text, tone) { return h("span", { class: "ad-tag ad-tag-" + tone, text: text }); }
    function reportTags(item, withApproved) {
        var tags = [];
        if (item.review.state === "pending") { tags.push(tag(L("admin.tag.needsReview"), "warn")); }
        if (item.review.state === "rejected") { tags.push(tag(L("admin.tag.rejected"), "bad")); }
        if (item.review.state === "approved" && withApproved) { tags.push(tag(L("admin.tag.approved"), "good")); }
        if (item.archived) { tags.push(tag(L("admin.tag.archived"), "neutral")); }
        if (item.legacyStatus) { tags.push(tag(L("admin.tag.legacyStatus", { status: legacyLabel(item.legacyStatus) }), "warn")); }
        if (item.matchId) { tags.push(tag(L("admin.tag.linked", { id: item.matchId }), "info")); }
        return tags;
    }
    function statusCell(item) { return h("span", { class: "ad-status-stack" }, [pill(item.status)].concat(reportTags(item, false))); }
    function reportButton(item) {
        var btn = viewButton(L("admin.viewDetails"), item.name, function (e) { openItem(item, item.type, e.currentTarget); });
        btn.setAttribute("data-report-id", item.id);
        return btn;
    }

    function itemCell(item) {
        return h("span", { class: "ad-item-cell" }, [thumb(item), h("span", null, [h("strong", { text: item.name }), h("small", { text: item.id })])]);
    }

    function setupTable(key) {
        var table = TABLES[key];
        table.page = 1;
        table.form = document.querySelector('.ad-toolbar[data-table="' + key + '"]');
        table.body = $(key + "Body");
        table.count = $(key + "Count");
        table.empty = $(key + "Empty");
        table.pager = $(key + "Pager");

        table.form.addEventListener("input", function () { table.page = 1; renderTable(key); });
        table.form.addEventListener("submit", function (e) { e.preventDefault(); });
        table.form.addEventListener("reset", function () { setTimeout(function () { table.page = 1; renderTable(key); }, 0); });
        renderTable(key);
    }

    // Rows in the chosen "Show" scope (lost/found only): current, archived or all reports
    function inScope(key) {
        var table = TABLES[key], f = table.form.elements;
        var show = f.show ? f.show.value : "all";
        return table.data.filter(function (row) {
            return show === "all" || (show === "archived") === !!row.archived;
        });
    }

    function dateRange(key) {
        var f = TABLES[key].form.elements;
        if (!f.from || !f.to) { return { from: "", to: "", error: "" }; }
        var from = f.from.value, to = f.to.value;
        if (from && to && from > to) {
            return { from: "", to: "", error: L("admin.dateRangeError") };
        }
        return { from: from, to: to, error: "" };
    }

    var SORTERS = {
        newest: function (a, b) { return b.date.localeCompare(a.date) || (b.time || "").localeCompare(a.time || ""); },
        oldest: function (a, b) { return a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""); },
        "name-asc": function (a, b) { return a.name.localeCompare(b.name, "tr") || b.date.localeCompare(a.date); },
        "name-desc": function (a, b) { return b.name.localeCompare(a.name, "tr") || b.date.localeCompare(a.date); }
    };

    function filtered(key) {
        var table = TABLES[key], f = table.form.elements;
        var q = norm(f.q.value);
        var category = f.category ? f.category.value : "all";
        var status = f.status ? f.status.value : "all";
        var review = f.review ? f.review.value : "all";
        var range = dateRange(key);
        var rows = inScope(key).filter(function (row) {
            return (q === "" || table.search(row, q)) &&
                (category === "all" || row.category === category) &&
                (status === "all" || (key === "users" ? accountState(row) : row.status) === status) &&
                (review === "all" || row.review.state === review) &&
                (!range.from || row.date >= range.from) &&
                (!range.to || row.date <= range.to);
        });
        if (f.sort && SORTERS[f.sort.value]) { rows = rows.slice().sort(SORTERS[f.sort.value]); }
        return rows;
    }

    function renderTable(key) {
        var table = TABLES[key];
        var rows = filtered(key);
        var size = Number(prefs.pageSize) || 5;
        var pages = Math.max(1, Math.ceil(rows.length / size));
        table.page = Math.min(Math.max(1, table.page), pages);
        var start = (table.page - 1) * size;
        var slice = rows.slice(start, start + size);

        table.body.textContent = "";
        slice.forEach(function (row) { table.body.appendChild(table.row(row)); });
        table.empty.hidden = rows.length > 0;
        var f = table.form.elements;
        var scope = f.show ? inScope(key) : table.data;
        // Noun key: admin.noun.<lost|found|archivedLost|archivedFound|claims|users> (.one / .other)
        var nounKey = f.show && f.show.value === "archived" ? "archived" + key.charAt(0).toUpperCase() + key.slice(1) : key;
        var text = rows.length === scope.length
            ? L("admin.count.all", { count: rows.length, noun: L("admin.noun." + nounKey, { count: rows.length }) })
            : L("admin.count.some", { rows: rows.length, count: scope.length, noun: L("admin.noun." + nounKey, { count: scope.length }) });
        if (f.show && f.show.value === "current") {
            var archived = table.data.length - scope.length;
            if (archived) { text += L("admin.count.hidden", { count: archived }); }
        }
        table.count.textContent = text;
        if (f.from) {
            var range = dateRange(key), error = $(key + "DateError");
            error.textContent = range.error;
            error.hidden = !range.error;
            [f.from, f.to].forEach(function (input) { if (range.error) { input.setAttribute("aria-invalid", "true"); } else { input.removeAttribute("aria-invalid"); } });
        }
        renderPager(key, rows.length, pages, start, slice.length);
        renderReviewBar(key);
    }

    // "N reports need review" bar above the lost / found tables
    function renderReviewBar(key) {
        var bar = $(key + "Review");
        if (!bar) { return; }
        var table = TABLES[key];
        var pending = table.data.filter(function (r) { return r.review.state === "pending" && !r.archived; }).length;
        bar.textContent = "";
        bar.className = "ad-review-bar" + (pending ? " is-pending" : "");
        bar.appendChild(icon(pending ? "i-clock" : "i-check"));
        bar.appendChild(h("span", { text: pending
            ? L("admin.reviewBar." + key, { count: pending })
            : L(key === "lost" ? "admin.reviewBar.noneLost" : "admin.reviewBar.noneFound") }));
        if (pending) {
            bar.appendChild(h("button", { type: "button", class: "ad-link-btn", text: L("admin.reviewBar.show"), onclick: function () {
                var f = table.form.elements;
                f.review.value = "pending";
                f.show.value = "current";
                table.page = 1;
                renderTable(key);
                f.review.focus();
            } }));
        }
    }

    function renderPager(key, total, pages, start, shown) {
        var table = TABLES[key];
        var nav = table.pager;
        nav.textContent = "";
        if (total === 0) { return; }
        nav.appendChild(h("p", { class: "ad-page-info", text: L("admin.pager.info", { from: start + 1, to: start + shown, total: total }) }));
        if (pages === 1) { return; }
        var buttons = h("div", { class: "ad-page-buttons" });
        function go(p) { table.page = p; renderTable(key); var cur = nav.querySelector('[aria-current="page"]'); if (cur) { cur.focus(); } }
        buttons.appendChild(h("button", { type: "button", class: "ad-page-btn", "aria-label": L("admin.pager.prev"), disabled: table.page === 1, onclick: function () { go(table.page - 1); } }, [icon("i-chevron-left")]));
        for (var p = 1; p <= pages; p++) {
            (function (n) {
                buttons.appendChild(h("button", { type: "button", class: "ad-page-btn", "aria-label": L("admin.pager.page", { n: n }), "aria-current": n === table.page ? "page" : null, text: String(n), onclick: function () { go(n); } }));
            })(p);
        }
        buttons.appendChild(h("button", { type: "button", class: "ad-page-btn", "aria-label": L("admin.pager.next"), disabled: table.page === pages, onclick: function () { go(table.page + 1); } }, [icon("i-chevron-right")]));
        nav.appendChild(buttons);
    }

    // Visible text of a filter option. The option values stay the stored English values.
    function optionText(name, value) {
        if (value === "all") { return L("admin.options." + name + ".all"); }
        if (name === "categories") { return catLabel(value); }
        if (name === "reviewStates") { return valueLabel("review", value); }
        if (name === "userStatuses") { return L("admin.account." + value); }
        return statusLabel(value);
    }
    function fillSelects() {
        document.querySelectorAll("select[data-options]").forEach(function (select) {
            var name = select.getAttribute("data-options");
            var opt = OPTIONS[name];
            select.appendChild(h("option", { value: "all", text: optionText(name, "all") }));
            opt.values.forEach(function (v) { select.appendChild(h("option", { value: v, text: optionText(name, v) })); });
        });
    }
    // After a language change: new option text, same values and selection
    function relabelSelects() {
        document.querySelectorAll("select[data-options]").forEach(function (select) {
            var name = select.getAttribute("data-options");
            Array.prototype.forEach.call(select.options, function (o) { o.textContent = optionText(name, o.value); });
        });
    }

    /* =====================================================
       Dashboard overview
       ===================================================== */
    function renderRecent() {
        var all = LOST_ITEMS.map(function (i) { return { item: i, type: "lost" }; })
            .concat(FOUND_ITEMS.map(function (i) { return { item: i, type: "found" }; }))
            .sort(function (a, b) { return b.item.date.localeCompare(a.item.date); })
            .slice(0, 7);
        var body = $("adRecentBody");
        body.textContent = "";
        all.forEach(function (entry) {
            var item = entry.item;
            body.appendChild(h("tr", null, [
                td(L("admin.col.item"), [itemCell(item)], "ad-cell-main"),
                td(L("admin.col.category"), [catLabel(item.category)]),
                td(L("admin.col.type"), [h("span", { class: "ad-type ad-type-" + entry.type, text: valueLabel("itemType", entry.type === "lost" ? "Lost" : "Found") })]),
                td(L("admin.col.date"), [formatDate(item.date)]),
                td(L("admin.col.location"), [item.location]),
                td(L("admin.col.status"), [pill(item.status)]),
                td("", [viewButton(L("admin.viewDetails"), item.name, function (e) { openItem(item, entry.type, e.currentTarget); })], "ad-cell-actions")
            ]));
        });
    }

    function renderAttention() {
        var list = $("adAttentionList");
        list.textContent = "";   // drawn again after a language change
        CLAIMS.filter(function (c) { return c.status === "pending"; })
            .slice(0, 5)
            .forEach(function (c) {
                var item = itemById(c.item), user = userById(c.user);
                list.appendChild(h("li", null, [
                    h("span", { class: "ad-attention-text" }, [
                        h("strong", { text: item.name }),
                        h("span", { text: c.id + " · " + user.name }),
                        h("span", null, [pill(c.status)])
                    ]),
                    viewButton(L("admin.viewClaim"), c.id, function (e) { openClaim(c, e.currentTarget); })
                ]));
            });
    }

    function renderClaimSummary() {
        var list = $("claimsSummary");
        list.textContent = "";   // drawn again after a language change
        OPTIONS.claimStatuses.values.forEach(function (status) {
            var count = CLAIMS.filter(function (c) { return c.status === status; }).length;
            list.appendChild(h("li", null, [
                h("button", { type: "button", class: "ad-sum-btn", "aria-label": L("admin.summaryAria", { status: statusLabel(status), count: count }), onclick: function () {
                    var select = $("claimsStatus");
                    select.value = status;
                    TABLES.claims.page = 1;
                    renderTable("claims");
                    select.focus();
                } }, [pill(status), h("span", { class: "ad-sum-value", text: String(count) })])
            ]));
        });
    }

    /* =====================================================
       Details dialog
       ===================================================== */
    var dialog = $("adDialog");
    var dialogOpener = null;

    function openDialog(kicker, title, body, footer, opener) {
        $("adDialogKicker").textContent = kicker;
        $("adDialogTitle").textContent = title;
        var b = $("adDialogBody"), f = $("adDialogFoot");
        b.textContent = ""; f.textContent = "";
        setDialogStatus("");
        body.forEach(function (n) { if (n) { b.appendChild(n); } });   // optional parts may be null
        (footer || []).forEach(function (n) { f.appendChild(n); });
        b.scrollTop = 0;
        if (!dialog.open) {
            dialogOpener = opener || document.activeElement;
            dialog.showModal();
        }
        $("adDialogClose").focus();
    }
    function closeDialog() { if (dialog.open) { dialog.close(); } }
    dialog.addEventListener("close", function () {
        if (dialogOpener && document.contains(dialogOpener)) { dialogOpener.focus(); }
        else if (dialogOpener) {
            // The table was re-rendered after a change: return focus to the same report's button.
            var id = dialogOpener.getAttribute && dialogOpener.getAttribute("data-report-id");
            var again = id && document.querySelector('section:not([hidden]) [data-report-id="' + id + '"]');
            if (again) { again.focus(); }
            else { var heading = document.querySelector("section:not([hidden]) h2"); if (heading) { heading.focus(); } }
        }
        dialogOpener = null;
        currentReportId = null;
    });

    // Message line under the dialog title (role="status"): success, validation and "unavailable" messages
    function setDialogStatus(text, tone) {
        var el = $("adDialogStatus");
        el.textContent = text || "";
        el.className = "ad-dialog-status" + (tone ? " ad-dialog-status-" + tone : "");
        el.hidden = !text;
    }
    dialog.addEventListener("click", function (e) { if (e.target === dialog) { closeDialog(); } });
    $("adDialogClose").addEventListener("click", closeDialog);

    function dl(rows) {
        var list = h("dl", { class: "ad-dl" });
        rows.forEach(function (r) { list.appendChild(h("dt", { text: r[0] })); list.appendChild(h("dd", null, [r[1]])); });
        return list;
    }
    function section(title, children) { return h("div", { class: "ad-detail-section" }, [h("h3", { text: title })].concat(children)); }
    function closeBtn() { return h("button", { type: "button", class: "ad-btn ad-btn-ghost", text: L("admin.close"), onclick: closeDialog }); }
    function backendNote() { return h("p", { class: "ad-dialog-note" }, [h("span", { class: "ad-backend-tag" }, [icon("i-lock"), L("admin.requiresBackend")]), L("admin.backendNoteText")]); }
    function disabledBtn(label) { return h("button", { type: "button", class: "ad-btn", disabled: true, title: L("admin.requiresBackendTitle"), text: label }); }
    function linkBtn(text, onClick) { return h("button", { type: "button", class: "ad-link-btn", text: text, onclick: onClick }); }

    /* =====================================================
       Report management dialog (SCRUM-52)
       Views: report details, edit form and confirmation steps.
       Every change goes through ReportStore (demo mode: this browser only).
       ===================================================== */
    var currentReportId = null;

    function missing(text) { return h("span", { class: "ad-missing", text: text || L("admin.notProvided") }); }
    function orMissing(value, text) { return value ? value : missing(text); }
    function para(text, cls) { return h("p", { class: cls, text: text }); }
    function notice(tone, text) {
        return h("div", { class: "ad-notice ad-notice-" + tone }, [icon(tone === "bad" ? "i-x-circle" : "i-info"), h("p", { text: text })]);
    }
    function unavailable(text) { return h("p", { class: "ad-unavailable" }, [icon("i-lock"), h("span", { text: text })]); }
    function smallBtn(label, cls, onClick, disabled) {
        return h("button", { type: "button", class: "ad-btn ad-btn-sm " + cls, text: label, onclick: onClick, disabled: !!disabled });
    }
    function demoNote() {
        return h("p", { class: "ad-dialog-note" }, [h("span", { class: "ad-demo-tag" }, [icon("i-info"), L("admin.demoMode")]), L("admin.savedHere")]);
    }

    function refreshReportViews() {
        renderTable("lost");
        renderTable("found");
        renderRecent();
    }
    function savedText(res) {
        return res && res.saved === false ? L("admin.saved.unavailable") : L("admin.saved.ok");
    }
    // Shows the report again with a success message after a change.
    function afterChange(item, message, res) {
        refreshReportViews();
        openItem(item, item.type, null, { text: message + savedText(res), tone: "good" });
    }
    function focusStatus() { var el = $("adDialogStatus"); if (!el.hidden) { el.focus(); } }
    function showError(err) {
        setDialogStatus(err && err.message ? err.message : L("admin.e.generic"), "bad");
        focusStatus();
    }

    function openItem(item, type, opener, flash) {
        if (!item) { return; }
        var isLost = item.type === "lost";
        var user = isLost ? userById(item.reporter) : null;
        var pending = item.review.state === "pending";
        currentReportId = item.id;

        var rows = [
            [L("admin.col.reference"), item.id],
            [L("admin.col.category"), catLabel(item.category)],
            [L(isLost ? "admin.lastSeenLocation" : "admin.col.foundLocation"), item.location],
            [L(isLost ? "admin.dateLost" : "admin.dateFound"), formatDate(item.date)],
            [L("admin.approxTime"), orMissing(item.time)],
            [L("admin.col.status"), pill(item.status)]
        ];
        if (user) { rows.push([L("admin.reportedBy"), linkBtn(user.name, function () { openUser(user); })]); }

        var body = [h("div", { class: "ad-report-tags" }, [h("span", { class: "ad-type ad-type-" + item.type, text: L(isLost ? "admin.lostReport" : "admin.foundReport") })].concat(reportTags(item, true)))];
        if (item.archived) { body.push(notice("info", L("admin.archivedNotice"))); }
        if (pending) { body.push(reviewSection(item)); }
        body.push(h("div", { class: "ad-detail-grid ad-detail-section" }, [photoFigure(item), dl(rows)]));
        body.push(section(L("admin.description"), [h("p", null, [orMissing(item.description, L("admin.noDescription"))])]));
        body.push(section(L(isLost ? "admin.uniqueDetails" : "admin.additionalDetails"), [h("p", null, [orMissing(item.details, L("admin.noDetails"))])]));
        body.push(contactSection(item));
        if (!pending) { body.push(reviewSection(item)); }
        body.push(statusSection(item));
        body.push(matchSection(item));
        if (!isLost) {
            var related = CLAIMS.filter(function (c) { return c.item === item.id; });
            body.push(section(L("admin.claimsForItem"), related.length
                ? [h("ul", { class: "ad-mini-list" }, related.map(function (c) {
                    return h("li", null, [linkBtn(c.id, function () { openClaim(c); }), " · " + userById(c.user).name + " · ", pill(c.status)]);
                }))]
                : [h("p", { text: L("admin.noClaimsForItem") })]));
        }
        body.push(notesSection(item));
        body.push(historySection(item));

        var footer = [
            demoNote(),
            item.archived
                ? h("button", { type: "button", class: "ad-btn ad-btn-outline", text: L("admin.restoreReport"), onclick: function () { restoreReport(item); } })
                : h("button", { type: "button", class: "ad-btn ad-btn-outline", text: L("admin.archiveReport"), onclick: function () { confirmArchive(item); } }),
            h("button", { type: "button", class: "ad-btn ad-btn-primary", text: L("admin.editReport"), disabled: item.archived,
                title: item.archived ? L("admin.restoreBeforeEdit") : null, onclick: function () { openEditForm(item); } }),
            closeBtn()
        ];
        openDialog(L(isLost ? "admin.kicker.lost" : "admin.kicker.found"), item.name, body, footer, opener);
        if (flash) { setDialogStatus(flash.text, flash.tone); focusStatus(); }
    }

    function photoFigure(item) {
        return h("figure", { class: "ad-photo" }, [thumb(item, true), h("figcaption", { text: item.photo
            ? L(item.photoLabel === "illustration" ? "admin.photo.captionIllustration" : "admin.photo.caption")
            : L("admin.photo.none") })]);
    }

    function contactSection(item) {
        var c = item.contact || emptyContact();
        var title = L(item.type === "lost" ? "admin.reporterContact" : "admin.handedInBy");
        if (!c.fullName && !c.phone && !c.email && !c.idNumber) {
            return section(title, [h("p", null, [missing(L(item.type === "lost" ? "admin.noContact" : "admin.noHandIn"))])]);
        }
        return section(title, [
            dl([
                [L("admin.fullName"), orMissing(c.fullName)],
                [L("admin.phone"), orMissing(c.phone)],
                [L("admin.emailAddress"), orMissing(c.email)],
                [L("admin.idNumber"), orMissing(c.idNumber)]
            ]),
            para(L("admin.personalInfo"), "ad-hint")
        ]);
    }

    function reviewSection(item) {
        var st = item.review.state;
        var children = [h("p", null, [L("admin.decisionLabel"), h("strong", { text: st === "pending" ? L("admin.waitingReview") : valueLabel("review", st) })])];
        if (st === "rejected") { children.push(h("p", null, [L("admin.reasonLabel"), h("strong", { text: item.review.reason || L("admin.noReason") })])); }
        children.push(para(L("admin.moderationHint"), "ad-hint"));
        if (item.archived) {
            children.push(unavailable(L("admin.reviewArchived")));
        } else {
            var actions = [];
            if (st !== "approved") { actions.push(smallBtn(L(st === "rejected" ? "admin.approveInstead" : "admin.approveReport"), "ad-btn-primary", function () { confirmApprove(item); })); }
            if (st !== "rejected") { actions.push(smallBtn(L("admin.rejectReport"), "ad-btn-danger", function () { confirmReject(item); })); }
            children.push(h("div", { class: "ad-action-row" }, actions));
        }
        return h("div", { class: "ad-detail-section ad-review-box" + (st === "pending" ? " is-pending" : "") },
            [h("h3", { text: L(st === "pending" ? "admin.needsReviewHeading" : "admin.reviewDecision") })].concat(children));
    }

    function statusSection(item) {
        var values = OPTIONS[item.type + "Statuses"].values;
        var blocked = item.archived ? L("admin.statusArchived")
            : item.review.state === "rejected" ? L("admin.e.rejectedStatus") : "";
        // Option values are the stored English statuses; only the text is translated
        var choices = values.map(function (v) {
            return h("option", { value: v, text: statusLabel(v), selected: v === item.status });
        });
        if (!item.status) { choices.unshift(h("option", { value: "", text: L("admin.chooseStatus"), selected: true })); }
        var select = h("select", { id: "adStatusSelect", disabled: !!blocked }, choices);
        var form = h("form", { class: "ad-inline-form", novalidate: true, onsubmit: function (e) {
            e.preventDefault();
            if (!select.value) {
                setDialogStatus(L("admin.chooseStatus"), "warn");
                focusStatus();
                return;
            }
            if (select.value === item.status) {
                setDialogStatus(L("admin.statusSame", { status: statusLabel(item.status) }), "warn");
                focusStatus();
                return;
            }
            ReportStore.setStatus(item.id, select.value).then(function (res) { afterChange(item, L("admin.statusUpdated", { status: statusLabel(item.status) }), res); }, showError);
        } }, [
            h("div", { class: "ad-field" }, [h("label", { for: "adStatusSelect", text: L("admin.lifecycleStatus") }), select]),
            h("button", { type: "submit", class: "ad-btn ad-btn-primary ad-btn-sm", text: L("admin.updateStatus"), disabled: !!blocked })
        ]);
        var children = [form, para(L("admin.statusHint." + item.type), "ad-hint")];
        if (item.legacyStatus) { children.unshift(notice("warn", L("admin.legacyStatusNote", { status: legacyLabel(item.legacyStatus) }))); }
        if (item.type === "found") {
            children.push(para(L("admin.archivedStatusHint"), "ad-hint"));
        }
        if (blocked) { children.push(unavailable(blocked)); }
        return section(L("admin.reportStatus"), children);
    }

    function matchCard(r, actions) {
        return h("div", { class: "ad-match-card" }, [
            thumb(r),
            h("span", { class: "ad-match-text" }, [
                h("strong", { text: r.name }),
                h("small", { text: r.id + " · " + r.location + " · " + formatDate(r.date) }),
                h("span", null, [pill(r.status)])
            ]),
            h("span", { class: "ad-match-actions" }, actions)
        ]);
    }

    function matchSection(item) {
        var isLost = item.type === "lost";
        if (item.matchId) {
            var other = itemById(item.matchId);
            var linked = [para(L("admin.linkedHint"), "ad-hint")];
            if (other) {
                linked.push(matchCard(other, [
                    linkBtn(L("admin.viewId", { id: other.id }), function () { openItem(other, other.type); }),
                    smallBtn(L("admin.removeLink"), "ad-btn-outline", function () { confirmUnlink(item); }, item.archived)
                ]));
            } else {
                linked.push(unavailable(L("admin.linkedMissing", { id: item.matchId })));
            }
            if (item.archived) { linked.push(unavailable(L("admin.restoreBeforeUnlink"))); }
            return section(L("admin.linkedSection." + item.type), linked);
        }
        if (item.archived) { return section(L("admin.matching"), [unavailable(L("admin.matchingArchived"))]); }
        if (item.review.state === "rejected") { return section(L("admin.matching"), [unavailable(L("admin.matchingRejected"))]); }
        var pool = isLost ? FOUND_ITEMS : LOST_ITEMS;
        var candidates = pool.filter(function (r) { return r.category === item.category && !r.archived && !r.matchId && r.review.state !== "rejected"; });
        var children = [para(L("admin.matchHint." + item.type, { category: catLabel(item.category) }), "ad-hint")];
        if (!candidates.length) {
            children.push(para(L("admin.noCandidates." + item.type), "ad-empty-inline"));
        } else {
            children.push(h("ul", { class: "ad-match-list" }, candidates.map(function (c) {
                return h("li", null, [matchCard(c, [smallBtn(L("admin.compareLink"), "ad-btn-outline", function () { confirmLink(item, c); })])]);
            })));
        }
        return section(L("admin.matching"), children);
    }

    function notesSection(item) {
        var notes = item.notes.slice().reverse();
        var text = h("textarea", { id: "adNoteText", rows: 3, maxlength: MAX_TEXT, "aria-describedby": "adNoteHint" });
        text.addEventListener("input", function () { text.removeAttribute("aria-invalid"); });
        var form = h("form", { class: "ad-note-form", novalidate: true, onsubmit: function (e) {
            e.preventDefault();
            if (!text.value.trim()) {
                setDialogStatus(L("admin.e.noteEmpty"), "bad");
                text.setAttribute("aria-invalid", "true");
                text.focus();
                return;
            }
            ReportStore.addNote(item.id, text.value).then(function (res) { afterChange(item, L("admin.noteAdded"), res); }, showError);
        } }, [
            h("div", { class: "ad-field" }, [
                h("label", { for: "adNoteText", text: L("admin.addNoteLabel") }),
                text,
                para(L("admin.upToChars", { max: MAX_TEXT }), "ad-hint")
            ]),
            h("button", { type: "submit", class: "ad-btn ad-btn-primary ad-btn-sm", text: L("admin.addNote") })
        ]);
        form.querySelector(".ad-hint").id = "adNoteHint";
        return h("div", { class: "ad-detail-section ad-notes" }, [
            h("h3", null, [L("admin.internalNotes") + " ", h("span", { class: "ad-internal-tag" }, [icon("i-lock"), L("admin.adminsOnly")])]),
            para(L("admin.notesHint"), "ad-hint"),
            notes.length
                ? h("ul", { class: "ad-note-list" }, notes.map(function (n) {
                    return h("li", null, [h("p", { text: n.text }), h("time", { datetime: n.date, text: formatDateTime(n.date) })]);
                }))
                : para(L("admin.noNotes"), "ad-empty-inline"),
            form
        ]);
    }

    /* History entries are stored in English (they are data, and older entries saved in this
       browser must keep working). In another language the known sentences are translated
       for display; user text inside them (reasons, item names) is kept as written, and
       anything unknown is shown exactly as stored. */
    var HISTORY_DETAILS = [
        { re: /^Sample record created for the demo\.$/, key: "sample" },
        { re: /^Not claimed within the holding period\.$/, key: "holding" },
        { re: /^The earlier rejection was reversed\.$/, key: "reversed" },
        { re: /^Removed the link to the other report\.$/, key: "unlinkedOther" },
        { re: /^Linked to (\S+)\.$/, key: "linkedTo", names: ["id"] },
        { re: /^Linked to (\S+) \(([\s\S]*)\)\. Statuses were not changed\.$/, key: "linkedToItem", names: ["id", "name"] },
        { re: /^Removed the link to (\S+) \(([\s\S]*)\)\.$/, key: "unlinkedItem", names: ["id", "name"] },
        { re: /^From “([\s\S]*)” to “([\s\S]*)”\.$/, key: "statusFromTo", names: ["from", "to"], status: true },
        { re: /^Set to “([\s\S]*)” \(the original status was unknown\)\.$/, key: "statusSet", names: ["to"], status: true },
        // Version 1 history kept with its original statuses (see migrateHistoryEntry)
        { re: /^Earlier status change: from “([\s\S]*)” to “([\s\S]*)”\.$/, key: "earlierStatusChange", names: ["from", "to"], legacy: true },
        { re: /^Changed: ([\s\S]*)\.$/, key: "changed", names: ["fields"], fields: true },
        { re: /^Reason: ([\s\S]*)$/, key: "reason", names: ["reason"] }
    ];
    function historyText(entry) {
        var english = isEnglish();
        var detail = entry.detail;
        for (var i = 0; detail && i < HISTORY_DETAILS.length; i++) {
            var rule = HISTORY_DETAILS[i], m = rule.re.exec(entry.detail);
            if (!m) { continue; }
            // English keeps the stored sentence, except that lowercase status values get their labels
            if (english && !rule.status) { break; }
            var params = {};
            (rule.names || []).forEach(function (name, n) { params[name] = m[n + 1]; });
            if (rule.status) { if (params.from) { params.from = statusLabel(params.from); } params.to = statusLabel(params.to); }
            if (rule.legacy) { params.from = legacyLabel(params.from); params.to = legacyLabel(params.to); }
            if (rule.fields) {
                params.fields = params.fields.split(", ").map(function (f) { return valueLabel("admin.editField", f); }).join(", ");
            }
            detail = L("admin.historyDetail." + rule.key, params);
            break;
        }
        return { action: english ? entry.action : valueLabel("admin.historyAction", entry.action), detail: detail };
    }

    function historySection(item) {
        var entries = item.history.map(function (e, i) { return { e: e, i: i }; })
            .sort(function (a, b) { return b.e.date.localeCompare(a.e.date) || b.i - a.i; });
        return section(L("admin.history"), [
            para(L("admin.historyHint"), "ad-hint"),
            h("ol", { class: "ad-history" }, entries.map(function (x) {
                var shown = historyText(x.e);
                return h("li", null, [
                    h("strong", { text: shown.action }),
                    shown.detail ? h("span", { text: shown.detail }) : null,
                    h("time", { datetime: x.e.date, text: formatDateTime(x.e.date) })
                ]);
            }))
        ]);
    }

    /* ---------------- Confirmation steps ---------------- */
    // Replaces the dialog content with a confirmation. Cancel returns to the report unchanged.
    function confirmView(o) {
        var item = o.item, reasonInput = null, reasonError = null;
        var nodes = o.body.slice();
        if (o.reason) {
            reasonInput = h("textarea", { id: "adReason", rows: 3, maxlength: 300, required: true, "aria-describedby": "adReasonHint" });
            reasonError = h("p", { class: "ad-field-error", id: "adReasonError", hidden: true });
            reasonInput.addEventListener("input", function () { reasonInput.removeAttribute("aria-invalid"); reasonError.hidden = true; });
            nodes.push(h("div", { class: "ad-field ad-detail-section" }, [
                h("label", { for: "adReason", text: L("admin.required", { label: o.reason.label }) }),
                h("p", { class: "ad-hint", id: "adReasonHint", text: o.reason.hint }),
                reasonInput,
                reasonError
            ]));
        }
        var form = h("form", { id: "adConfirmForm", novalidate: true, onsubmit: function (e) {
            e.preventDefault();
            var reason = reasonInput ? reasonInput.value.trim() : "";
            if (reasonInput && reason.length < 5) {
                reasonError.textContent = L(reason ? "admin.reasonTooShort" : "admin.reasonEmpty");
                reasonError.hidden = false;
                reasonInput.setAttribute("aria-invalid", "true");
                reasonInput.setAttribute("aria-describedby", "adReasonHint adReasonError");
                reasonInput.focus();
                return;
            }
            o.run(reason).then(function (res) { afterChange(item, o.done, res); }, showError);
        } }, nodes);
        openDialog(o.kicker, o.title, [form], [
            h("button", { type: "button", class: "ad-btn ad-btn-ghost", text: L("admin.cancel"), onclick: function () {
                openItem(item, item.type, null, { text: L("admin.cancelled"), tone: "info" });
            } }),
            h("button", { type: "submit", form: "adConfirmForm", class: "ad-btn " + (o.danger ? "ad-btn-danger" : "ad-btn-primary"), text: o.confirm })
        ]);
        if (reasonInput) { reasonInput.focus(); }
    }

    function confirmApprove(item) {
        confirmView({ item: item, kicker: L("admin.approve.kicker", { id: item.id }), title: L("admin.approve.title", { name: item.name }),
            body: [para(L("admin.approve.body", { status: statusLabel(item.status) }))],
            confirm: L("admin.approveReport"), done: L("admin.approve.done"),
            run: function () { return ReportStore.approve(item.id); } });
    }

    function confirmReject(item) {
        if (item.matchId) {
            setDialogStatus(L("admin.e.linkedReject", { id: item.matchId }), "warn");
            focusStatus();
            return;
        }
        confirmView({ item: item, kicker: L("admin.reject.kicker", { id: item.id }), title: L("admin.reject.title", { name: item.name }),
            body: [para(L("admin.reject.body"))],
            reason: { label: L("admin.reject.reasonLabel"), hint: L("admin.reject.reasonHint") },
            danger: true, confirm: L("admin.rejectReport"), done: L("admin.reject.done"),
            run: function (reason) { return ReportStore.reject(item.id, reason); } });
    }

    function confirmArchive(item) {
        var body = [para(L("admin.archive.body"))];
        if (item.matchId) { body.push(para(L("admin.archive.linkKept", { id: item.matchId }))); }
        confirmView({ item: item, kicker: L("admin.archive.kicker", { id: item.id }), title: L("admin.archive.title", { name: item.name }),
            body: body, confirm: L("admin.archiveReport"), done: L("admin.archive.done"),
            run: function () { return ReportStore.archive(item.id); } });
    }

    function restoreReport(item) {
        ReportStore.restore(item.id).then(function (res) { afterChange(item, L("admin.restore.done"), res); }, showError);
    }

    function compareColumn(title, r) {
        return h("div", { class: "ad-compare-col" }, [
            h("h3", { text: title }),
            thumb(r, true),
            dl([
                [L("admin.col.item"), r.name],
                [L("admin.col.reference"), r.id],
                [L("admin.col.category"), catLabel(r.category)],
                [L("admin.col.location"), r.location],
                [L("admin.col.date"), formatDate(r.date)],
                [L("admin.col.time"), orMissing(r.time)],
                [L("admin.col.status"), pill(r.status)]
            ]),
            h("p", { class: "ad-hint" }, [orMissing(r.description, L("admin.noDescription"))])
        ]);
    }

    function confirmLink(item, other) {
        var lost = item.type === "lost" ? item : other;
        var found = item.type === "lost" ? other : item;
        confirmView({ item: item, kicker: L("admin.link.kicker"), title: L("admin.link.title"),
            body: [
                h("div", { class: "ad-compare" }, [compareColumn(L("admin.lostReport"), lost), compareColumn(L("admin.foundReport"), found)]),
                notice("info", L("admin.link.notice"))
            ],
            confirm: L("admin.link.confirm"), done: L("admin.link.done", { lost: lost.id, found: found.id }),
            run: function () { return ReportStore.link(lost.id, found.id); } });
    }

    function confirmUnlink(item) {
        var other = itemById(item.matchId);
        confirmView({ item: item, kicker: L("admin.unlink.kicker", { id: item.id }), title: L("admin.unlink.title"),
            body: [para(L("admin.unlink.body", { id: item.id, other: item.matchId + (other ? " (" + other.name + ")" : "") }))],
            danger: true, confirm: L("admin.removeLink"), done: L("admin.unlink.done"),
            run: function () { return ReportStore.unlink(item.id); } });
    }

    /* ---------------- Edit form ---------------- */
    function openEditForm(item) {
        if (item.archived) {
            setDialogStatus(L("admin.editArchived"), "warn");
            focusStatus();
            return;
        }
        var isLost = item.type === "lost";
        var c = item.contact || emptyContact();
        var fields = {};

        function field(name, label, control, opts) {
            opts = opts || {};
            var id = "adEdit-" + name;
            control.id = id;
            control.name = name;
            var hintId = opts.hint ? id + "-hint" : null;
            if (hintId) { control.setAttribute("aria-describedby", hintId); }
            if (opts.required) { control.required = true; }
            var error = h("p", { class: "ad-field-error", id: id + "-error", hidden: true });
            fields[name] = { control: control, error: error, hintId: hintId };
            control.addEventListener("input", function () { control.removeAttribute("aria-invalid"); });
            return h("div", { class: "ad-field" + (opts.wide ? " ad-field-wide" : "") }, [
                h("label", { for: id, text: label + (opts.required ? " *" : "") }),
                opts.hint ? h("p", { class: "ad-hint", id: hintId, text: opts.hint }) : null,
                control,
                error
            ]);
        }
        function input(type, value, extra) { return h("input", Object.assign({ type: type, value: value || "", autocomplete: "off" }, extra || {})); }
        function area(value) { return h("textarea", { rows: 3, maxlength: MAX_TEXT, text: value || "" }); }

        // Option values are the stored English categories; only the text is translated
        var categoryNames = CATEGORIES.indexOf(item.category) === -1 ? CATEGORIES.concat([item.category]) : CATEGORIES;
        var category = h("select", null, categoryNames.map(function (v) { return h("option", { value: v, text: catLabel(v), selected: v === item.category }); }));
        var summary = h("div", { class: "ad-error-summary", id: "adEditErrors", tabindex: "-1", hidden: true });
        var optionalHint = L("admin.optionalUpTo", { max: MAX_TEXT });

        var form = h("form", { id: "adEditForm", class: "ad-edit-form", novalidate: true, onsubmit: submit }, [
            summary,
            para(L("admin.editIntro"), "ad-hint"),
            h("fieldset", { class: "ad-edit-group" }, [h("legend", { text: L("admin.itemDetails") }), h("div", { class: "ad-form-grid" }, [
                field("name", L("admin.itemName"), input("text", item.name, { maxlength: 80 }), { required: true }),
                field("category", L("admin.col.category"), category, { required: true }),
                field("location", L(isLost ? "admin.lastSeenLocation" : "admin.col.foundLocation"), input("text", item.location, { maxlength: 120 }), { required: true, wide: true }),
                field("date", L(isLost ? "admin.dateLost" : "admin.dateFound"), input("date", item.date, { max: todayIso() }), { required: true }),
                field("time", L("admin.approxTime"), input("time", item.time), { hint: L("admin.optional") }),
                field("description", L("admin.description"), area(item.description), { wide: true, hint: optionalHint }),
                field("details", L(isLost ? "admin.uniqueDetails" : "admin.additionalDetails"), area(item.details), { wide: true, hint: optionalHint })
            ])]),
            h("fieldset", { class: "ad-edit-group" }, [
                h("legend", { text: L(isLost ? "admin.reporterContact" : "admin.handedInBy") }),
                para(L(isLost ? "admin.contactRequired" : "admin.contactOptional"), "ad-hint"),
                h("div", { class: "ad-form-grid" }, [
                    field("fullName", L("admin.fullName"), input("text", c.fullName, { maxlength: 80 }), { required: isLost }),
                    field("phone", L("admin.phone"), input("tel", c.phone, { maxlength: 20 })),
                    field("email", L("admin.emailAddress"), input("email", c.email, { maxlength: 120 })),
                    field("idNumber", L("admin.idNumber"), input("text", c.idNumber, { maxlength: 20 }), { hint: L("admin.optional") })
                ])
            ]),
            unavailable(L("admin.photoUnavailable"))
        ]);

        function values() {
            function v(n) { return fields[n].control.value.trim(); }
            return {
                name: v("name"), category: v("category"), location: v("location"), date: v("date"), time: v("time"),
                description: v("description"), details: v("details"),
                contact: { fullName: v("fullName"), phone: v("phone"), email: v("email"), idNumber: v("idNumber") }
            };
        }

        function submit(e) {
            e.preventDefault();
            var vals = values();
            var errors = validateReport(Object.assign({ currentCategory: item.category }, vals), item.type);
            Object.keys(fields).forEach(function (n) {
                var f = fields[n];
                f.error.hidden = true;
                f.error.textContent = "";
                f.control.removeAttribute("aria-invalid");
                if (f.hintId) { f.control.setAttribute("aria-describedby", f.hintId); } else { f.control.removeAttribute("aria-describedby"); }
            });
            var shown = errors.filter(function (err, i) {
                return errors.findIndex(function (x) { return x.field === err.field; }) === i;
            });
            if (shown.length) {
                shown.forEach(function (err) {
                    var f = fields[err.field];
                    f.error.textContent = err.message;
                    f.error.hidden = false;
                    f.control.setAttribute("aria-invalid", "true");
                    f.control.setAttribute("aria-describedby", [f.hintId, f.error.id].filter(Boolean).join(" "));
                });
                summary.textContent = "";
                summary.appendChild(h("h3", { text: L("admin.correctFields", { count: shown.length }) }));
                summary.appendChild(h("ul", null, shown.map(function (err) {
                    return h("li", null, [h("a", { href: "#adEdit-" + err.field, text: err.message, onclick: function (ev) {
                        ev.preventDefault();
                        fields[err.field].control.focus();
                    } })]);
                })));
                summary.hidden = false;
                setDialogStatus(L("admin.notSaved"), "bad");
                summary.focus();
                return;
            }
            summary.hidden = true;
            ReportStore.update(item.id, vals).then(function (res) {
                if (res.unchanged) {
                    openItem(item, item.type, null, { text: L("admin.nothingChanged"), tone: "info" });
                    return;
                }
                afterChange(item, L("admin.changesSaved"), res);
            }, showError);
        }

        openDialog(L(isLost ? "admin.editKicker.lost" : "admin.editKicker.found", { id: item.id }), item.name, [form], [
            demoNote(),
            h("button", { type: "button", class: "ad-btn ad-btn-ghost", text: L("admin.cancel"), onclick: function () {
                openItem(item, item.type, null, { text: L("admin.editCancelled"), tone: "info" });
            } }),
            h("button", { type: "submit", form: "adEditForm", class: "ad-btn ad-btn-primary", text: L("admin.saveChanges") })
        ]);
        fields.name.control.focus();
    }

    /* ---------------- Reset demo reports ---------------- */
    function confirmResetReports(opener) {
        openDialog(L("admin.demoMode"), L("admin.resetDialog.title"), [
            para(L("admin.resetDialog.body"))
        ], [
            h("button", { type: "button", class: "ad-btn ad-btn-ghost", text: L("admin.cancel"), onclick: closeDialog }),
            h("button", { type: "button", class: "ad-btn ad-btn-danger", text: L("admin.resetReports"), onclick: function () {
                ReportStore.reset().then(function () {
                    refreshReportViews();
                    closeDialog();
                    toast(L("admin.resetDialog.done"));
                });
            } })
        ], opener);
    }
    document.querySelectorAll('[data-action="reset-reports"]').forEach(function (btn) {
        btn.addEventListener("click", function (e) { confirmResetReports(e.currentTarget); });
    });

    function openClaim(c, opener) {
        var item = itemById(c.item), user = userById(c.user);
        // The backend has one "pending" status (no separate "under review"), so the
        // review step is complete once a decision has been made.
        var decided = c.status === "approved" || c.status === "rejected";
        var reviewed = decided;
        var body = [
            h("div", { class: "ad-detail-grid" }, [thumb(item, true), dl([
                [L("admin.col.reference"), c.id],
                [L("admin.col.claimedItem"), linkBtn(item.name, function () { openItem(item, "found"); })],
                [L("admin.col.student"), linkBtn(user.name, function () { openUser(user); })],
                [L("admin.col.studentId"), user.studentId],
                [L("admin.col.email"), user.email],
                [L("admin.col.submitted"), formatDate(c.date)],
                [L("admin.col.status"), pill(c.status)]
            ])]),
            section(L("admin.studentExplanation"), [h("p", { text: c.explanation })]),
            // The questions and answers are what the student submitted, so they are shown as recorded
            section(L("admin.verificationAnswers"), [h("ul", { class: "ad-qa" }, c.answers.map(function (qa) {
                return h("li", null, [h("span", { text: qa[0] }), qa[1]]);
            }))]),
            section(L("admin.reviewProgress"), [h("ul", { class: "ad-steps" }, [
                h("li", null, [icon("i-check"), L("admin.claimSubmittedOn", { date: formatDate(c.date) })]),
                h("li", null, [icon(reviewed ? "i-check" : "i-clock"), L(reviewed ? "admin.reviewStarted" : "admin.waitingReview")]),
                h("li", null, [icon(decided ? "i-check" : "i-clock"), decided ? L("admin.decisionStatus", { status: statusLabel(c.status) }) : L("admin.decisionPending")])
            ])])
        ];
        openDialog(L("admin.claimKicker"), L("admin.claimTitle", { name: item.name }), body,
            [backendNote(), disabledBtn(L("admin.requestInfo")), disabledBtn(L("admin.reject")), disabledBtn(L("admin.approve")), closeBtn()], opener);
    }

    function openUser(u, opener) {
        var reports = LOST_ITEMS.filter(function (i) { return i.reporter === u.id; });
        var claims = CLAIMS.filter(function (c) { return c.user === u.id; });
        var body = [
            h("div", { class: "ad-item-cell" }, [h("span", { class: "ad-avatar", "aria-hidden": "true", text: initials(u.name) }), h("strong", { text: u.name })]),
            u.legacyStatus ? notice("warn", L("admin.legacyUserNote", { status: legacyLabel(u.legacyStatus) })) : null,
            h("div", { class: "ad-detail-section" }, [dl([
                [L("admin.col.email"), u.email],
                [L("admin.col.studentId"), u.studentId],
                [L("admin.accountStatus"), accountPill(u)],
                [L("admin.joined"), formatDate(u.joined)],
                [L("admin.numberOfReports"), String(u.reports)]
            ])]),
            section(L("admin.userReports"), reports.length
                ? [h("ul", { class: "ad-mini-list" }, reports.map(function (i) { return h("li", null, [linkBtn(i.name, function () { openItem(i, "lost"); }), " · " + formatDate(i.date)]); }))]
                : [h("p", { text: L("admin.noUserReports") })]),
            section(L("admin.claimsHeading"), claims.length
                ? [h("ul", { class: "ad-mini-list" }, claims.map(function (c) { return h("li", null, [linkBtn(c.id, function () { openClaim(c); }), " · ", pill(c.status)]); }))]
                : [h("p", { text: L("admin.noUserClaims") })])
        ];
        openDialog(L("admin.userKicker"), u.name, body,
            [backendNote(), disabledBtn(L("admin.resetPassword")), disabledBtn(L(u.is_blocked ? "admin.reactivate" : "admin.suspend")), closeBtn()], opener);
    }

    function openLogout(opener) {
        openDialog(L("admin.logoutKicker"), L("admin.logoutTitle"), [
            h("p", { text: L("admin.logoutText") })
        ], [
            h("button", { type: "button", class: "ad-btn ad-btn-ghost", text: L("admin.cancel"), onclick: closeDialog }),
            h("a", { href: "home.html", class: "ad-btn ad-btn-primary", text: L("admin.goHome") })
        ], opener);
    }

    /* =====================================================
       Navigation (sections, mobile drawer)
       ===================================================== */
    var sidebar = $("adSidebar"), overlay = $("adOverlay"), menuBtn = $("adMenuBtn");
    var mobileQuery = window.matchMedia("(max-width: 1100px)");

    var currentSection = null;

    // Browser tab title for the open section, in the chosen language
    function setTitle() {
        var name = currentSection || "dashboard";
        document.title = (name === "dashboard" ? "" : L("admin.section." + name) + " | ") + L("admin.pageTitle");
    }

    function showSection(name, moveFocus) {
        if (!SECTIONS[name]) { name = prefs.startSection in SECTIONS ? prefs.startSection : "dashboard"; }
        currentSection = name;
        document.querySelectorAll("[data-section-panel]").forEach(function (panel) {
            panel.hidden = panel.getAttribute("data-section-panel") !== name;
        });
        document.querySelectorAll(".ad-nav a").forEach(function (link) {
            if (link.getAttribute("data-section") === name) { link.setAttribute("aria-current", "page"); }
            else { link.removeAttribute("aria-current"); }
        });
        setTitle();
        closeDrawer(false);
        closePopovers();
        if (name === "reports") { renderChart(); }
        if (moveFocus) {
            window.scrollTo(0, 0);
            var heading = document.querySelector('[data-section-panel="' + name + '"] h2');
            if (heading) { heading.focus({ preventScroll: true }); }
        }
    }

    // Switch sections immediately on click; the hash keeps Back/Forward and bookmarks working.
    function goTo(name) {
        if (location.hash !== "#" + name) { location.hash = name; }
        showSection(name, true);
    }
    document.addEventListener("click", function (e) {
        var link = e.target.closest("a[data-section]");
        if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) { return; }
        e.preventDefault();
        goTo(link.getAttribute("data-section"));
    });
    window.addEventListener("hashchange", function () {
        var name = location.hash.slice(1);
        // In-page anchors such as the skip link (#adMain) are not sections: leave their focus alone.
        if (name && !SECTIONS[name] && document.getElementById(name)) { return; }
        if (name !== currentSection) { showSection(name, true); }
    });

    function openDrawer() {
        sidebar.classList.add("is-open");
        overlay.hidden = false;
        menuBtn.setAttribute("aria-expanded", "true");
        document.querySelector(".ad-main-wrap").inert = true;
        void sidebar.offsetWidth;   // apply the visible state before moving focus
        var current = sidebar.querySelector('.ad-nav a[aria-current="page"]') || sidebar.querySelector(".ad-nav a");
        current.focus();
    }
    function closeDrawer(returnFocus) {
        if (!sidebar.classList.contains("is-open")) { return; }
        sidebar.classList.remove("is-open");
        overlay.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
        document.querySelector(".ad-main-wrap").inert = false;
        if (returnFocus) { menuBtn.focus(); }
    }
    menuBtn.addEventListener("click", openDrawer);
    $("adSidebarClose").addEventListener("click", function () { closeDrawer(true); });
    overlay.addEventListener("click", function () { closeDrawer(true); });
    mobileQuery.addEventListener("change", function (e) { if (!e.matches) { closeDrawer(false); } });

    /* ---------------- Popovers: notifications & profile ---------------- */
    var POPOVERS = [
        { btn: $("adBellBtn"), panel: $("adNotifications") },
        { btn: $("adProfileBtn"), panel: $("adProfileMenu") }
    ];
    function closePopovers(except) {
        POPOVERS.forEach(function (p) {
            if (p === except) { return; }
            p.panel.hidden = true;
            p.btn.setAttribute("aria-expanded", "false");
        });
    }
    POPOVERS.forEach(function (p) {
        p.btn.addEventListener("click", function () {
            var open = p.panel.hidden;
            closePopovers(p);
            closeSearch();
            p.panel.hidden = !open;
            p.btn.setAttribute("aria-expanded", String(open));
            if (open) { var first = p.panel.querySelector("button"); if (first) { first.focus(); } }
        });
    });

    function renderNotifications() {
        var list = $("adNotifList");
        list.textContent = "";
        NOTIFICATIONS.forEach(function (n) {
            list.appendChild(h("li", null, [h("button", {
                type: "button", class: "ad-notif" + (n.unread ? " is-unread" : ""),
                onclick: function () {
                    n.unread = false;
                    renderNotifications();
                    closePopovers();
                    openTarget(n.target, $("adBellBtn"));
                }
            }, [
                h("span", { class: "ad-notif-dot", "aria-hidden": "true" }),
                h("span", { class: "ad-notif-text" }, [
                    h("strong", { text: notifText(n, "title") }),
                    h("span", { text: notifText(n, "text") }),
                    h("time", { text: notifTime(n) + (n.unread ? L("admin.unreadSuffix") : "") })
                ])
            ])]));
        });
        var unread = NOTIFICATIONS.filter(function (n) { return n.unread; }).length;
        $("adBellBadge").textContent = unread ? String(unread) : "";
        $("adBellLabel").textContent = unread ? L("admin.bell.unread", { count: unread }) : L("admin.bell.none");
        $("adMarkAllRead").disabled = unread === 0;
    }
    // Sample notifications keep their English title/text/time; other languages use the kind and params
    function notifText(n, part) {
        return isEnglish() || !n.kind ? n[part] : L("admin.notif." + n.kind + "." + part, n.params);
    }
    function notifTime(n) {
        if (isEnglish() || !n.ago) { return n.time; }
        return n.ago.unit === "yesterday" ? L("admin.ago.yesterday") : L("admin.ago." + n.ago.unit, { count: n.ago.count });
    }
    $("adMarkAllRead").addEventListener("click", function () {
        NOTIFICATIONS.forEach(function (n) { n.unread = false; });
        renderNotifications();
        toast(L("admin.markedRead"));
        $("adNotifList").querySelector("button").focus();
    });

    function openTarget(target, opener) {
        if (target.type === "claim") { openClaim(findById(CLAIMS, target.id), opener); }
        else if (target.type === "lost") { openItem(findById(LOST_ITEMS, target.id), "lost", opener); }
        else if (target.type === "found") { openItem(findById(FOUND_ITEMS, target.id), "found", opener); }
        else if (target.type === "user") { openUser(userById(target.id), opener); }
    }

    document.querySelectorAll("[data-goto]").forEach(function (btn) {
        btn.addEventListener("click", function () { closePopovers(); goTo(btn.getAttribute("data-goto")); });
    });
    document.querySelectorAll('[data-action="logout"]').forEach(function (btn) {
        btn.addEventListener("click", function () { closePopovers(); openLogout($("adProfileBtn")); });
    });
    $("adLogout").addEventListener("click", function (e) { var opener = mobileQuery.matches ? menuBtn : e.currentTarget; closeDrawer(false); openLogout(opener); });

    /* ---------------- Global search ---------------- */
    var searchInput = $("adGlobalSearch"), searchBox = $("adSearchResults"), searchList = $("adSearchList");

    function closeSearch() { searchBox.hidden = true; searchInput.setAttribute("aria-expanded", "false"); }

    function runSearch() {
        var q = norm(searchInput.value);
        searchList.textContent = "";
        if (q.length < 2) { closeSearch(); return; }
        var hits = [];
        LOST_ITEMS.forEach(function (i) { if (TABLES.lost.search(i, q)) { hits.push({ label: i.name, meta: L("admin.hit.lost", { id: i.id }), item: i, open: function (o) { openItem(i, "lost", o); } }); } });
        FOUND_ITEMS.forEach(function (i) { if (TABLES.found.search(i, q)) { hits.push({ label: i.name, meta: L("admin.hit.found", { id: i.id }), item: i, open: function (o) { openItem(i, "found", o); } }); } });
        CLAIMS.forEach(function (c) { if (TABLES.claims.search(c, q)) { hits.push({ label: c.id, meta: L("admin.hit.claim", { name: itemById(c.item).name }), item: itemById(c.item), open: function (o) { openClaim(c, o); } }); } });
        USERS.forEach(function (u) { if (TABLES.users.search(u, q)) { hits.push({ label: u.name, meta: L("admin.hit.student", { id: u.studentId }), user: u, open: function (o) { openUser(u, o); } }); } });

        var shown = hits.slice(0, 8);
        $("adSearchStatus").textContent = hits.length === 0 ? L("admin.results.none", { q: searchInput.value.trim() })
            : L("admin.results", { count: hits.length }) + (hits.length > shown.length ? L("admin.results.more", { shown: shown.length }) : "");
        shown.forEach(function (hit) {
            var lead = hit.user ? h("span", { class: "ad-avatar", "aria-hidden": "true", text: initials(hit.user.name) }) : thumb(hit.item);
            searchList.appendChild(h("li", null, [h("button", { type: "button", class: "ad-search-hit", onclick: function () {
                closeSearch();
                hit.open(searchInput);
            } }, [lead, h("span", { class: "ad-search-hit-text" }, [h("strong", { text: hit.label }), h("span", { text: hit.meta })])])]));
        });
        searchBox.hidden = false;
        searchInput.setAttribute("aria-expanded", "true");
    }
    searchInput.addEventListener("input", function () { closePopovers(); runSearch(); });
    searchInput.addEventListener("focus", function () { if (norm(searchInput.value).length >= 2) { runSearch(); } });
    searchInput.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { var first = searchList.querySelector("button"); if (first) { e.preventDefault(); first.focus(); } }
    });
    searchList.addEventListener("keydown", function (e) {
        var buttons = Array.prototype.slice.call(searchList.querySelectorAll("button"));
        var i = buttons.indexOf(document.activeElement);
        if (e.key === "ArrowDown" && i < buttons.length - 1) { e.preventDefault(); buttons[i + 1].focus(); }
        if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? buttons[i - 1] : searchInput).focus(); }
    });

    /* ---------------- Global: outside click and Escape ---------------- */
    document.addEventListener("click", function (e) {
        if (!e.target.closest(".ad-header-search")) { closeSearch(); }
        if (!e.target.closest(".ad-popover-wrap")) { closePopovers(); }
    });
    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape" || dialog.open) { return; }
        if (!searchBox.hidden) { closeSearch(); searchInput.focus(); return; }
        var open = POPOVERS.filter(function (p) { return !p.panel.hidden; })[0];
        if (open) { closePopovers(); open.btn.focus(); return; }
        if (sidebar.classList.contains("is-open")) { closeDrawer(true); }
    });

    /* =====================================================
       Reports: chart, claims by status, activity log
       ===================================================== */
    var chartEl = $("adChart"), tooltip = $("adChartTooltip");
    var lastChartWidth = 0;

    function svgEl(tag, attrs) {
        var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
        Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
        return node;
    }
    // Column with a 4px rounded top and a square base
    function columnPath(x, y, w, hgt) {
        var r = Math.min(4, w / 2, hgt);
        return "M" + x + "," + (y + hgt) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y +
            "H" + (x + w - r) + "Q" + (x + w) + "," + y + " " + (x + w) + "," + (y + r) + "V" + (y + hgt) + "Z";
    }

    function renderChart() {
        var width = Math.max(280, Math.round(chartEl.clientWidth));
        if (!chartEl.clientWidth || width === lastChartWidth) { return; }
        lastChartWidth = width;
        var height = 260, m = { top: 12, right: 8, bottom: 30, left: 34 };
        var plotW = width - m.left - m.right, plotH = height - m.top - m.bottom;
        var max = 40, ticks = [0, 10, 20, 30, 40];
        var band = plotW / MONTHLY.length;
        var barW = Math.min(24, (band - 16) / 2);
        var y = function (v) { return m.top + plotH - (v / max) * plotH; };

        var svg = svgEl("svg", { viewBox: "0 0 " + width + " " + height, width: width, height: height, role: "group", "aria-label": L("admin.chart.aria") });
        ticks.forEach(function (t) {
            svg.appendChild(svgEl("line", { class: "ad-grid-line", x1: m.left, x2: width - m.right, y1: y(t), y2: y(t) }));
            var label = svgEl("text", { class: "ad-axis-text", x: m.left - 8, y: y(t) + 4, "text-anchor": "end" });
            label.textContent = String(t);
            svg.appendChild(label);
        });
        MONTHLY.forEach(function (d, i) {
            var cx = m.left + band * i + band / 2;
            var g = svgEl("g", {});
            g.appendChild(svgEl("path", { class: "ad-bar-lost", d: columnPath(cx - barW - 1, y(d.lost), barW, y(0) - y(d.lost)) }));
            g.appendChild(svgEl("path", { class: "ad-bar-found", d: columnPath(cx + 1, y(d.found), barW, y(0) - y(d.found)) }));
            var label = svgEl("text", { class: "ad-axis-text", x: cx, y: height - 10, "text-anchor": "middle" });
            label.textContent = monthShort(d);
            g.appendChild(label);
            var hit = svgEl("rect", { class: "ad-hit", x: m.left + band * i + 2, y: m.top, width: band - 4, height: plotH, rx: 6, tabindex: "0", role: "img",
                "aria-label": L("admin.chart.point", { month: monthLong(d), lost: d.lost, found: d.found }) });
            ["mouseenter", "focus"].forEach(function (ev) { hit.addEventListener(ev, function () { showTip(d, hit); }); });
            ["mouseleave", "blur"].forEach(function (ev) { hit.addEventListener(ev, hideTip); });
            g.appendChild(hit);
            svg.appendChild(g);
        });
        chartEl.textContent = "";
        chartEl.appendChild(svg);
    }

    // English keeps the original month labels; other languages use the locale's month names
    function monthShort(d) { return isEnglish() ? d.month : formatDate(d.iso, { month: "short" }); }
    function monthLong(d) { return isEnglish() ? d.label : formatDate(d.iso, { month: "long", year: "numeric" }); }

    function showTip(d, target) {
        tooltip.textContent = "";
        tooltip.appendChild(h("strong", { text: monthLong(d) }));
        [[L("admin.lostItems"), d.lost, "var(--ad-series-lost)"], [L("admin.foundItems"), d.found, "var(--ad-series-found)"]].forEach(function (r) {
            var sw = h("span", { class: "ad-tip-swatch" });
            sw.style.background = r[2];
            tooltip.appendChild(h("span", { class: "ad-tip-row" }, [sw, r[0], h("b", { text: String(r[1]) })]));
        });
        tooltip.hidden = false;
        var panel = chartEl.closest(".ad-panel").getBoundingClientRect();
        var box = target.getBoundingClientRect();
        var left = box.left - panel.left + box.width / 2 - tooltip.offsetWidth / 2;
        left = Math.max(8, Math.min(left, panel.width - tooltip.offsetWidth - 8));
        tooltip.style.left = left + "px";
        tooltip.style.top = (box.top - panel.top + 8) + "px";
    }
    function hideTip() { tooltip.hidden = true; }

    var chartToggle = $("adChartToggle"), chartTable = $("adChartTable");
    function buildChartTable() {
        var cols = [L("admin.chart.month"), L("admin.lostItems"), L("admin.foundItems"), L("admin.chart.total")];
        chartTable.textContent = "";
        chartTable.appendChild(h("table", { class: "ad-table" }, [
            h("caption", { class: "ad-visually-hidden", text: L("admin.chart.caption") }),
            h("thead", null, [h("tr", null, cols.map(function (t) { return h("th", { scope: "col", text: t }); }))]),
            h("tbody", null, MONTHLY.map(function (d) {
                return h("tr", null, [td(cols[0], [monthLong(d)], "ad-cell-main"), td(cols[1], [String(d.lost)]), td(cols[2], [String(d.found)]), td(cols[3], [String(d.lost + d.found)])]);
            }))
        ]));
    }
    chartToggle.addEventListener("click", function () {
        var showTable = chartTable.hidden;
        if (!chartTable.firstChild) { buildChartTable(); }
        chartTable.hidden = !showTable;
        chartEl.hidden = showTable;
        document.querySelector(".ad-legend").hidden = showTable;
        chartToggle.textContent = L(showTable ? "admin.showChart" : "admin.showTable");
        chartToggle.setAttribute("aria-expanded", String(showTable));
        if (!showTable) { lastChartWidth = 0; renderChart(); }
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { if (!$("section-reports").hidden && !chartEl.hidden) { renderChart(); } }, 120);
    });

    function renderClaimBars() {
        var list = $("adClaimBars");
        list.textContent = "";
        var fill = { pending: "ad-fill-warn", approved: "ad-fill-good", rejected: "ad-fill-bad" };
        var max = 0, counts = {};
        OPTIONS.claimStatuses.values.forEach(function (s) { counts[s] = CLAIMS.filter(function (c) { return c.status === s; }).length; max = Math.max(max, counts[s]); });
        OPTIONS.claimStatuses.values.forEach(function (s) {
            var bar = h("span", { class: "ad-bar-fill " + fill[s] });
            bar.style.width = (counts[s] / max * 100) + "%";
            list.appendChild(h("li", null, [
                h("span", { class: "ad-barlist-row" }, [pill(s), h("b", { text: L("admin.claimCount", { count: counts[s] }) })]),
                h("span", { class: "ad-bar-track", "aria-hidden": "true" }, [bar])
            ]));
        });
    }

    var ACTIVITY_LOOK = {
        report: { icon: "i-lost", cls: "ad-tone-lost" },
        claim: { icon: "i-claims", cls: "ad-tone-pending" },
        status: { icon: "i-check", cls: "ad-tone-good" }
    };
    function renderTimeline(filter) {
        var list = $("adTimeline");
        list.textContent = "";
        ACTIVITY.filter(function (a) { return filter === "all" || a.type === filter; }).forEach(function (a) {
            var look = ACTIVITY_LOOK[a.type];
            list.appendChild(h("li", null, [
                h("span", { class: "ad-tl-icon " + look.cls }, [icon(look.icon)]),
                h("span", { class: "ad-tl-text" }, [h("strong", { text: valueLabel("admin.activity", a.title) }), h("span", { text: a.text }), h("time", { datetime: a.time, text: formatDateTime(a.time) })])
            ]));
        });
    }
    document.querySelectorAll("[data-activity]").forEach(function (chip) {
        chip.addEventListener("click", function () {
            document.querySelectorAll("[data-activity]").forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
            renderTimeline(chip.getAttribute("data-activity"));
        });
    });

    /* =====================================================
       Settings (stored in this browser only)
       ===================================================== */
    var settingsForm = $("adSettingsForm");
    function fillSettings() {
        var f = settingsForm.elements;
        f.startSection.value = prefs.startSection;
        f.pageSize.value = String(prefs.pageSize);
        f.compact.checked = !!prefs.compact;
        ["notifyLost", "notifyFound", "notifyClaims", "notifyDigest"].forEach(function (k) { f[k].checked = !!prefs[k]; });
    }
    function applyPrefs() {
        $("adMain").classList.toggle("ad-compact", !!prefs.compact);
        Object.keys(TABLES).forEach(function (k) { if (TABLES[k].form) { renderTable(k); } });
    }
    settingsForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var f = settingsForm.elements;
        prefs = {
            startSection: f.startSection.value, pageSize: Number(f.pageSize.value), compact: f.compact.checked,
            notifyLost: f.notifyLost.checked, notifyFound: f.notifyFound.checked, notifyClaims: f.notifyClaims.checked, notifyDigest: f.notifyDigest.checked
        };
        var ok = savePrefs();
        applyPrefs();
        setSettingsStatus(ok ? "admin.prefsSaved" : "admin.prefsApplied");
    });
    $("adSettingsReset").addEventListener("click", function () {
        prefs = Object.assign({}, DEFAULT_PREFS);
        savePrefs();
        fillSettings();
        applyPrefs();
        setSettingsStatus("admin.prefsRestored");
    });
    // The last message key is kept so the message can be shown again in another language
    var settingsStatusKey = null;
    function setSettingsStatus(key) {
        settingsStatusKey = key;
        $("adSettingsStatus").textContent = key ? L(key) : "";
    }

    /* =====================================================
       Start
       ===================================================== */
    var today = new Date();
    var todayEl = $("adToday");
    function showToday() {
        todayEl.textContent = i18n ? i18n.formatDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
            : today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
    showToday();
    todayEl.setAttribute("datetime", today.toISOString().slice(0, 10));

    /* ---------------- Language change: redraw generated content ---------------- */
    var reportsReady = false;
    // The backend category list arrived (categories.js): use its names and labels
    document.addEventListener("categorieschange", function () {
        if (!window.campusCategories) { return; }
        var names = window.campusCategories.names();
        CATEGORIES.length = 0;
        Array.prototype.push.apply(CATEGORIES, names);
        if (reportsReady) { redrawContent(); }
    });
    function redrawContent() {
        Object.keys(TABLES).forEach(function (k) { if (TABLES[k].form) { renderTable(k); } });
        renderRecent();
        renderAttention();
        renderClaimSummary();
        renderClaimBars();
        var chip = document.querySelector('[data-activity][aria-pressed="true"]');
        renderTimeline(chip ? chip.getAttribute("data-activity") : "all");
        renderNotifications();
        if (!searchBox.hidden) { runSearch(); }
    }
    document.addEventListener("languagechange", function () {
        relabelSelects();
        showToday();
        setTitle();
        setSettingsStatus(settingsStatusKey);
        chartToggle.textContent = L(chartTable.hidden ? "admin.showTable" : "admin.showChart");
        if (chartTable.firstChild) { buildChartTable(); }
        lastChartWidth = 0;
        if (!$("section-reports").hidden && !chartEl.hidden) { renderChart(); }
        hideTip();
        if (!reportsReady) { return; }
        redrawContent();
    });

    fillSelects();
    fillSettings();
    $("adMain").classList.toggle("ad-compact", !!prefs.compact);
    seedReports();
    // Demo mode: load saved changes from this browser, then draw the page.
    ReportStore.load().then(function () {
        Object.keys(TABLES).forEach(setupTable);
        renderRecent();
        renderAttention();
        renderClaimSummary();
        renderClaimBars();
        renderTimeline("all");
        renderNotifications();
        reportsReady = true;
        showSection(location.hash.slice(1), false);
    });
})();
