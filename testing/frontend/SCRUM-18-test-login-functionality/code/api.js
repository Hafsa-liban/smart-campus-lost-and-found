// Small helpers shared by every page: calling the backend and keeping the login session.

const TOKEN_KEY = "lf_token";
const USER_KEY = "lf_user";

// Sends a JSON request to the backend and returns the parsed response body.
// Throws an Error with a readable message when the request fails.
async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (auth) {
        const token = getToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch (networkError) {
        throw new Error("Cannot reach the server. Make sure the backend is running on " + API_BASE_URL);
    }

    let data = {};
    try {
        data = await response.json();
    } catch (parseError) {
        // The server sent something that is not JSON; fall through with an empty body.
    }

    if (!response.ok || data.success === false) {
        // Backend errors look like { success: false, message, errors?: [] }
        let message = data.message || `Request failed (${response.status})`;
        if (Array.isArray(data.errors) && data.errors.length > 0) {
            const extra = data.errors.filter((e) => e !== data.message);
            if (extra.length > 0) message += "\n" + extra.join("\n");
        }
        throw new Error(message);
    }

    return data;
}

function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY));
    } catch (e) {
        return null;
    }
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

// Shows a message in a page's message box. type is "error" or "success".
function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
    element.hidden = false;
}

function hideMessage(element) {
    element.hidden = true;
    element.textContent = "";
}
