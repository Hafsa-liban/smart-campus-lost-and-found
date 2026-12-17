/* =====================================================
   Smart Campus Lost & Found - Language support (EN / TR)

   How to use on any page:
   1. Load this file before the page's own script:
        <script src="i18n.js"></script>
   2. Mark text with attributes (the English text stays in the HTML
      as a fallback):
        data-i18n="key"              -> replaces the element's text
        data-i18n-placeholder="key"  -> placeholder attribute
        data-i18n-title="key"        -> title attribute
        data-i18n-aria-label="key"   -> aria-label attribute
        data-i18n-alt="key"          -> alt attribute (images)
   3. A language selector is any <select data-lang-select> with
      options value="en" and value="tr".
   4. In JavaScript, use t("key") for alerts or generated text, and
      listen for the "languagechange" event on document to re-render.

   English is the default. The chosen language is saved in
   localStorage, so it stays the same across pages and refreshes.
   ===================================================== */

(function () {
    "use strict";

    var STORAGE_KEY = "smartCampusLanguage";
    var DEFAULT_LANGUAGE = "en";
    var SUPPORTED_LANGUAGES = ["en", "tr"];

    var translations = {
        en: {
            /* Shared (header, navigation, footer) */
            "common.university": "OSTİM Technical University",
            "common.appName": "Smart Campus Lost & Found",
            "common.logoAlt": "OSTİM Technical University Logo",
            "common.developedBy": "Developed by Skill Up",
            "nav.label": "Main navigation",
            "nav.home": "Home",
            "nav.search": "Search Items",
            "nav.reportLost": "Report Lost Item",
            "nav.reportFound": "Report Found Item",
            "nav.signIn": "Sign In",
            "lang.label": "Select language",

            /* Homepage */
            "home.pageTitle": "Smart Campus Lost & Found | OSTİM Technical University",
            "home.heroTitle": "Lost Something? Found Something?",
            "home.heroText": "Welcome to the Smart Campus Lost & Found System. Helping students reconnect with their lost belongings across campus.",
            "home.searchLabel": "Search lost and found items",
            "home.searchPlaceholder": "Search items…",
            "home.searchButton": "Search",
            "home.campusAlt": "University campus",
            "home.howTitle": "How It Works",
            "home.step1Title": "01. Report",
            "home.step1Text": "Report an item you have lost or found on campus.",
            "home.step2Title": "02. Search",
            "home.step2Text": "Search through reported items to find a match.",
            "home.step3Title": "03. Recover",
            "home.step3Text": "Reconnect with the owner and recover the item.",
            "home.recentTitle": "Recently Reported Items",
            "home.recentText": "Explore recently reported lost and found belongings.",
            "home.emptyTitle": "No items reported yet",
            "home.emptyText": "Newly reported lost and found items will appear here. Lost something? Report it so others can help you find it.",
            "home.viewAll": "View All Items"
        },

        tr: {
            /* Ortak (üst bilgi, menü, alt bilgi) */
            "common.university": "OSTİM Teknik Üniversitesi",
            "common.appName": "Akıllı Kampüs Kayıp & Bulunan Eşya",
            "common.logoAlt": "OSTİM Teknik Üniversitesi Logosu",
            "common.developedBy": "Skill Up tarafından geliştirildi",
            "nav.label": "Ana menü",
            "nav.home": "Ana Sayfa",
            "nav.search": "Eşya Ara",
            "nav.reportLost": "Kayıp Eşya Bildir",
            "nav.reportFound": "Bulunan Eşya Bildir",
            "nav.signIn": "Giriş Yap",
            "lang.label": "Dil seçin",

            /* Ana sayfa */
            "home.pageTitle": "Akıllı Kampüs Kayıp & Bulunan Eşya | OSTİM Teknik Üniversitesi",
            "home.heroTitle": "Bir Şey mi Kaybettiniz? Bir Şey mi Buldunuz?",
            "home.heroText": "Akıllı Kampüs Kayıp & Bulunan Eşya Sistemi'ne hoş geldiniz. Öğrencilerin kampüste kaybettikleri eşyalarına yeniden kavuşmalarına yardımcı oluyoruz.",
            "home.searchLabel": "Kayıp ve bulunan eşyalarda ara",
            "home.searchPlaceholder": "Eşya ara…",
            "home.searchButton": "Ara",
            "home.campusAlt": "Üniversite kampüsü",
            "home.howTitle": "Nasıl Çalışır?",
            "home.step1Title": "01. Bildir",
            "home.step1Text": "Kampüste kaybettiğiniz veya bulduğunuz bir eşyayı bildirin.",
            "home.step2Title": "02. Ara",
            "home.step2Text": "Eşleşme bulmak için bildirilen eşyalar arasında arama yapın.",
            "home.step3Title": "03. Eşyana Kavuş",
            "home.step3Text": "Eşyanın sahibiyle iletişime geçin ve eşyayı geri alın.",
            "home.recentTitle": "Son Bildirilen Eşyalar",
            "home.recentText": "Son bildirilen kayıp ve bulunan eşyalara göz atın.",
            "home.emptyTitle": "Henüz bildirilen eşya yok",
            "home.emptyText": "Yeni bildirilen kayıp ve bulunan eşyalar burada görünecek. Bir şey mi kaybettiniz? Başkalarının bulmanıza yardımcı olabilmesi için bildirin.",
            "home.viewAll": "Tüm Eşyaları Gör"
        }
    };

    /* Attribute name -> what it translates */
    var ATTRIBUTE_TARGETS = {
        "data-i18n-placeholder": "placeholder",
        "data-i18n-title": "title",
        "data-i18n-aria-label": "aria-label",
        "data-i18n-alt": "alt"
    };

    function isSupported(lang) {
        return SUPPORTED_LANGUAGES.indexOf(lang) !== -1;
    }

    function getSavedLanguage() {
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            return isSupported(saved) ? saved : DEFAULT_LANGUAGE;
        } catch (error) {
            return DEFAULT_LANGUAGE;   // storage blocked: fall back to English
        }
    }

    var currentLanguage = getSavedLanguage();

    /* Translate a key. Falls back to English, then to the key itself. */
    function t(key) {
        var table = translations[currentLanguage] || {};
        if (Object.prototype.hasOwnProperty.call(table, key)) {
            return table[key];
        }
        if (Object.prototype.hasOwnProperty.call(translations.en, key)) {
            return translations.en[key];
        }
        return key;
    }

    function hasKey(key) {
        return Object.prototype.hasOwnProperty.call(translations.en, key);
    }

    function translatePage() {
        document.documentElement.lang = currentLanguage;

        document.querySelectorAll("[data-i18n]").forEach(function (element) {
            var key = element.getAttribute("data-i18n");
            if (hasKey(key)) {
                element.textContent = t(key);
            }
        });

        Object.keys(ATTRIBUTE_TARGETS).forEach(function (dataAttribute) {
            var target = ATTRIBUTE_TARGETS[dataAttribute];
            document.querySelectorAll("[" + dataAttribute + "]").forEach(function (element) {
                var key = element.getAttribute(dataAttribute);
                if (hasKey(key)) {
                    element.setAttribute(target, t(key));
                }
            });
        });

        document.querySelectorAll("[data-lang-select]").forEach(function (select) {
            select.value = currentLanguage;
        });
    }

    function setLanguage(lang) {
        if (!isSupported(lang)) {
            return;
        }
        currentLanguage = lang;
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        } catch (error) {
            /* storage blocked: the change still applies to this page */
        }
        translatePage();
        document.dispatchEvent(new CustomEvent("languagechange", { detail: { language: lang } }));
    }

    function init() {
        document.querySelectorAll("[data-lang-select]").forEach(function (select) {
            select.addEventListener("change", function () {
                setLanguage(select.value);
            });
        });
        translatePage();

        /* Keep other open tabs in the same language: when the language is
           changed in one tab, the "storage" event fires in the others. */
        window.addEventListener("storage", function (event) {
            if (event.key === STORAGE_KEY && isSupported(event.newValue) &&
                    event.newValue !== currentLanguage) {
                currentLanguage = event.newValue;
                translatePage();
                document.dispatchEvent(new CustomEvent("languagechange", { detail: { language: currentLanguage } }));
            }
        });
    }

    /* Available to other scripts: t("key"), i18n.setLanguage("tr"), ... */
    window.t = t;
    window.i18n = {
        t: t,
        setLanguage: setLanguage,
        getLanguage: function () { return currentLanguage; },
        translatePage: translatePage
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
