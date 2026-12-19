// Translated text from i18n.js; the English text is used if i18n.js is not loaded (SCRUM-56)
function i18nText(key, english) {
    return typeof window.t === "function" ? window.t(key) : english;
}

const foundItemForm = document.getElementById("foundItemForm");

foundItemForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();

    // Require at least one contact method
    if (phone === "" && email === "") {
        alert(i18nText("report.alertContact", "Please enter a phone number or email address."));
        return;
    }

    // Validate email if provided
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email !== "" && !emailPattern.test(email)) {
        alert(i18nText("report.alertEmail", "Please enter a valid email address."));
        return;
    }

    // Validate phone if provided
    const phonePattern = /^\+?[0-9\s()-]{7,20}$/;

    if (phone !== "" && !phonePattern.test(phone)) {
        alert(i18nText("report.alertPhone", "Please enter a valid phone number."));
        return;
    }

    alert(i18nText("found.alertSuccess", "Your found item report has been completed successfully!"));

    foundItemForm.reset();
});