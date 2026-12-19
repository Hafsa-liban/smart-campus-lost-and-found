const items = [
    {
        name: "Black Wallet",
        category: "Other",
        type: "Lost",
        location: "University Library"
    },
    {
        name: "Samsung Phone",
        category: "Electronics",
        type: "Found",
        location: "Main Building"
    },
    {
        name: "Student ID Card",
        category: "ID / Cards",
        type: "Lost",
        location: "Computer Lab"
    },
    {
        name: "Blue Backpack",
        category: "Bags",
        type: "Found",
        location: "University Cafeteria"
    },
    {
        name: "Silver Keys",
        category: "Keys",
        type: "Lost",
        location: "Classroom D101"
    }
];

// Translated text from i18n.js; the English text is used if i18n.js is not loaded (SCRUM-56)
function i18nText(key, english) {
    return typeof window.t === "function" ? window.t(key) : english;
}

// Category and Lost/Found labels in the chosen language. The stored values stay in English.
function valueText(group, value) {
    return window.i18n ? window.i18n.valueLabel(group, value) : value;
}

// Get HTML elements
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const typeFilter = document.getElementById("typeFilter");
const resultsContainer = document.getElementById("resultsContainer");
const searchButton = document.getElementById("searchButton");
const resetButton = document.getElementById("resetButton");

// Display search results
function displayItems(filteredItems) {
    resultsContainer.innerHTML = "";

    if (filteredItems.length === 0) {
        resultsContainer.innerHTML = "<p>" + i18nText("search.noResults", "No matching items found.") + "</p>";
        return;
    }

    filteredItems.forEach(function(item) {
        const card = document.createElement("div");
        card.className = "item-card";

        card.innerHTML = `
            <h4>${item.name}</h4>
            <p><strong>${i18nText("search.category", "Category:")}</strong> ${valueText("category", item.category)}</p>
            <p><strong>${i18nText("search.type", "Type:")}</strong> ${valueText("itemType", item.type)}</p>
            <p><strong>${i18nText("search.location", "Location:")}</strong> ${item.location}</p>
        `;

        resultsContainer.appendChild(card);
    });
}

// Search and filter items
function searchItems() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedType = typeFilter.value;

    const filteredItems = items.filter(function(item) {
        const matchesName = item.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            item.category === selectedCategory;

        const matchesType =
            selectedType === "all" ||
            item.type === selectedType;

        return matchesName && matchesCategory && matchesType;
    });

    displayItems(filteredItems);
}

// Search button
searchButton.addEventListener("click", searchItems);

// Search while typing
searchInput.addEventListener("input", searchItems);

// Update results when category changes
categoryFilter.addEventListener("change", searchItems);

// Update results when item type changes
typeFilter.addEventListener("change", searchItems);

// Reset all filters
resetButton.addEventListener("click", function() {
    searchInput.value = "";
    categoryFilter.value = "all";
    typeFilter.value = "all";
    displayItems(items);
});

// Show the results again in the new language (the filters stay as they are)
document.addEventListener("languagechange", searchItems);

// Category labels from the backend arrived (categories.js): show them on the cards
document.addEventListener("categorieschange", searchItems);

// Show all sample items when page opens
displayItems(items);