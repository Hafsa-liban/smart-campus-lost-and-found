// Search page for found items.
// Loads GET {API_BASE_URL}/found-items once, then filters the list in the browser.

const searchForm = document.getElementById("searchForm");
const listMessage = document.getElementById("listMessage");
const resultCount = document.getElementById("resultCount");
const resultsContainer = document.getElementById("resultsContainer");

// Backend origin, used to build full image URLs like http://localhost:5001/uploads/x.jpg
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

let allItems = [];

// Accepts { items: [...] }, { data: [...] }, { foundItems: [...] } or a plain array
function extractItems(data) {
    if (Array.isArray(data)) return data;
    return data.items || data.data || data.foundItems || data.found_items || [];
}

function imageUrl(item) {
    const path = item.image_url || item.image || item.photo;
    if (!path) return "";
    if (/^https?:\/\//.test(path)) return path;
    return BACKEND_ORIGIN + "/" + String(path).replace(/^\/+/, "");
}

function formatDate(dateText) {
    if (!dateText) return "-";
    const date = new Date(dateText);
    return isNaN(date) ? dateText : date.toLocaleDateString();
}

// Builds one card with textContent only (safe against HTML in user input)
function createCard(item) {
    const card = document.createElement("article");
    card.className = "item-card";

    const src = imageUrl(item);
    if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = item.item_name || "Found item";
        img.onerror = () => img.remove();
        card.appendChild(img);
    }

    const badge = document.createElement("span");
    badge.className = "item-badge badge-found";
    badge.textContent = "FOUND";
    card.appendChild(badge);

    const title = document.createElement("h4");
    title.textContent = item.item_name || "Unnamed item";
    card.appendChild(title);

    const rows = [
        ["Category", item.category],
        ["Location", item.location],
        ["Date found", formatDate(item.date_found)],
    ];
    for (const [label, text] of rows) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = label + ": ";
        p.appendChild(strong);
        p.appendChild(document.createTextNode(text || "-"));
        card.appendChild(p);
    }

    if (item.description) {
        const desc = document.createElement("p");
        desc.className = "item-description";
        desc.textContent = item.description;
        card.appendChild(desc);
    }

    return card;
}

function render(items) {
    resultsContainer.innerHTML = "";
    resultCount.textContent = `${items.length} item(s) found`;

    if (items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "no-results";
        empty.textContent = "No found items match your search.";
        resultsContainer.appendChild(empty);
        return;
    }
    items.forEach((item) => resultsContainer.appendChild(createCard(item)));
}

function applyFilters() {
    const keyword = document.getElementById("keyword").value.trim().toLowerCase();
    const category = document.getElementById("categoryFilter").value;
    const location = document.getElementById("locationFilter").value.trim().toLowerCase();
    const dateFrom = document.getElementById("dateFrom").value;

    const filtered = allItems.filter((item) => {
        const text = [item.item_name, item.description, item.extra_details].join(" ").toLowerCase();
        if (keyword && !text.includes(keyword)) return false;
        if (category && item.category !== category) return false;
        if (location && !String(item.location || "").toLowerCase().includes(location)) return false;
        if (dateFrom && String(item.date_found || "").slice(0, 10) < dateFrom) return false;
        return true;
    });

    render(filtered);
}

async function loadItems() {
    hideMessage(listMessage);
    try {
        const data = await apiRequest("/found-items", { auth: true });
        allItems = extractItems(data);
        applyFilters();
    } catch (error) {
        resultCount.textContent = "";
        showMessage(listMessage, error.message, "error");
    }
}

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applyFilters();
});

searchForm.addEventListener("reset", function () {
    // Wait until the browser has cleared the inputs, then show all items again
    setTimeout(applyFilters, 0);
});

loadItems();
