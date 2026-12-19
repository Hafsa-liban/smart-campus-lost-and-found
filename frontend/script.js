console.log("JavaScript is connected!");
// Translated text from i18n.js; the English text is used if i18n.js is not loaded (SCRUM-56)
function i18nText(key, english) {
    return typeof window.t === "function" ? window.t(key) : english;
}

const loginForm = document.getElementById("loginForm");

// Listen for form submission
loginForm.addEventListener("submit", function(event) {

    // Prevent the page from refreshing
    event.preventDefault();

    // Get the email and password
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Check that both fields contain information
    if (email.trim() === "" || password.trim() === "") {
        alert(i18nText("login.alertMissing", "Please enter your email and password."));
        return;
    }

    // Demonstration message
    alert(i18nText("login.alertDemo", "Your login form is working! Real account authentication will be connected to the backend."));

});