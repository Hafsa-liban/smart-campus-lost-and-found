// SCRUM-23/24: Found Item reporting form. Validates the form and sends it to the backend.
// POST {API_BASE_URL}/found-items  (multipart/form-data, snake_case fields, optional "image" file)

const foundItemForm = document.getElementById("foundItemForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");
const photoInput = document.getElementById("photo");
const photoPreview = document.getElementById("photoPreview");
const dateInput = document.getElementById("dateFound");

const MAX_PHOTO_MB = 5;

// Date found cannot be in the future
const today = new Date().toISOString().split("T")[0];
dateInput.max = today;

// If the user is logged in, fill their contact details automatically
const user = getUser();
if (user) {
    document.getElementById("fullName").value = user.full_name || "";
    document.getElementById("email").value = user.email || "";
    document.getElementById("studentId").value = user.student_id || "";
}

// Show a small preview of the chosen photo
photoInput.addEventListener("change", function () {
    const file = photoInput.files[0];
    if (!file) {
        photoPreview.hidden = true;
        return;
    }
    photoPreview.src = URL.createObjectURL(file);
    photoPreview.hidden = false;
});

function value(id) {
    return document.getElementById(id).value.trim();
}

// Returns a list of error messages (empty list = form is valid)
function validateForm() {
    const errors = [];

    if (value("itemName") === "") errors.push("Item name is required.");
    if (value("category") === "") errors.push("Please select a category.");
    if (value("dateFound") === "") errors.push("Date found is required.");
    else if (value("dateFound") > today) errors.push("Date found cannot be in the future.");
    if (value("location") === "") errors.push("Found location is required.");
    if (value("fullName") === "") errors.push("Full name is required.");

    const phone = value("phone");
    const email = value("email");

    if (phone === "" && email === "") {
        errors.push("Please enter a phone number or email address.");
    }
    if (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Please enter a valid email address.");
    }
    if (phone !== "" && !/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
        errors.push("Please enter a valid phone number.");
    }

    const file = photoInput.files[0];
    if (file) {
        if (!file.type.startsWith("image/")) errors.push("The photo must be an image file.");
        if (file.size > MAX_PHOTO_MB * 1024 * 1024) errors.push(`The photo must be smaller than ${MAX_PHOTO_MB} MB.`);
    }

    if (!document.getElementById("agreement").checked) {
        errors.push("Please confirm the information is accurate.");
    }

    return errors;
}

foundItemForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    hideMessage(formMessage);

    const errors = validateForm();
    if (errors.length > 0) {
        showMessage(formMessage, errors.join("\n"), "error");
        return;
    }

    // Field names match the backend style (snake_case)
    const formData = new FormData();
    formData.append("item_name", value("itemName"));
    formData.append("category", value("category"));
    formData.append("description", value("description"));
    formData.append("date_found", value("dateFound"));
    formData.append("time_found", value("timeFound"));
    formData.append("location", value("location"));
    formData.append("finder_name", value("fullName"));
    formData.append("phone", value("phone"));
    formData.append("email", value("email"));
    formData.append("student_id", value("studentId"));
    formData.append("extra_details", value("extraDetails"));
    if (photoInput.files[0]) formData.append("image", photoInput.files[0]);

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const data = await apiRequest("/found-items", { method: "POST", body: formData, auth: true });
        foundItemForm.reset(); // reset first: the reset handler hides the message box
        showMessage(formMessage, data.message || "Your found item report has been submitted successfully!", "success");
    } catch (error) {
        showMessage(formMessage, error.message, "error");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Found Item Report";
    }
});

foundItemForm.addEventListener("reset", function () {
    hideMessage(formMessage);
    photoPreview.hidden = true;
});
