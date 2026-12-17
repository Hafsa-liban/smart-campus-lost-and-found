// Shared helpers: calling the backend, reading the login token, showing messages.

const TOKEN_KEY = "lf_token";
const USER_KEY = "lf_user";

// Sends a request to the backend and returns the parsed JSON body.
// body can be a plain object (sent as JSON) or a FormData (sent as multipart, for photo upload).
async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
    const headers = {};
    const isFormData = body instanceof FormData;
    if (body && !isFormData) headers["Content-Type"] = "application/json";

    if (auth) {
        const token = getToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
        });
    } catch (networkError) {
        throw new Error("Cannot reach the server. Make sure the backend is running on " + API_BASE_URL);
    }

    let data = {};
    try {
        data = await response.json();
    } catch (parseError) {
        // Not JSON (for example an HTML 404 page)
    }

    if (response.status === 404 && !data.message) {
        throw new Error(`The backend has no route for ${method} /api${path} yet (404).`);
    }

    if (!response.ok || data.success === false) {
        let message = data.message || `Request failed (${response.status})`;
        if (Array.isArray(data.errors) && data.errors.length > 0) {
            const extra = data.errors.filter((e) => e !== data.message);
            if (extra.length > 0) message += "\n" + extra.join("\n");
        }
        throw new Error(message);
    }

    return data;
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

function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `message ${type}`;
    element.hidden = false;
    element.scrollIntoView({ behavior: "smooth", block: "center" });
}

function hideMessage(element) {
    element.hidden = true;
    element.textContent = "";
}

// Login session helpers (same as the login frontend)
function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}
