// Register page: creates an account, then signs the user in.

const registerForm = document.getElementById("registerForm");
const messageBox = document.getElementById("message");
const submitButton = registerForm.querySelector("button[type='submit']");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideMessage(messageBox);

    const full_name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirmPassword").value;

    if (!full_name || !email || !password) {
        showMessage(messageBox, "Please fill in all fields.", "error");
        return;
    }
    if (password !== confirm) {
        showMessage(messageBox, "Passwords do not match.", "error");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";

    try {
        const data = await apiRequest("/auth/register", {
            method: "POST",
            body: { full_name, email, password },
        });

        // If the backend returns a token on register, sign in right away.
        if (data.token) {
            saveSession(data.token, data.user);
            window.location.href = "home.html";
            return;
        }

        // Otherwise log in with the same details.
        const login = await apiRequest("/auth/login", {
            method: "POST",
            body: { email, password },
        });
        saveSession(login.token, login.user);
        window.location.href = "home.html";
    } catch (error) {
        showMessage(messageBox, error.message, "error");
        submitButton.disabled = false;
        submitButton.textContent = "Create Account";
    }
});
