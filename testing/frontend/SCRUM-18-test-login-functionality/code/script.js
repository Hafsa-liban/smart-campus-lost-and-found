// Login page: sends the email and password to the backend and stores the token.

// Already signed in? Go straight to the home page.
if (getToken()) {
    window.location.href = "home.html";
}

const loginForm = document.getElementById("loginForm");
const messageBox = document.getElementById("message");
const submitButton = loginForm.querySelector("button[type='submit']");

loginForm.addEventListener("submit", async function (event) {
    // Prevent the page from refreshing
    event.preventDefault();
    hideMessage(messageBox);

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Basic front-end validation (the backend checks everything again)
    if (email === "" || password.trim() === "") {
        showMessage(messageBox, "Please enter your email and password.", "error");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Signing in...";

    try {
        // Backend returns { success, message, user, token }
        const data = await apiRequest("/auth/login", {
            method: "POST",
            body: { email, password },
        });

        saveSession(data.token, data.user);
        showMessage(messageBox, "Signed in! Redirecting...", "success");
        window.location.href = "home.html";
    } catch (error) {
        showMessage(messageBox, error.message, "error");
        submitButton.disabled = false;
        submitButton.textContent = "Sign In";
    }
});
