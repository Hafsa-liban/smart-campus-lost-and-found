// Home page: only for signed-in users. Shows who is logged in and allows logout.

const user = getUser();

if (!getToken() || !user) {
    window.location.href = "index.html";
} else {
    document.getElementById("userName").textContent = user.full_name;
    document.getElementById("userEmail").textContent = user.email;
    document.getElementById("userStudentId").textContent = user.student_id || "-";
    document.getElementById("userRole").textContent = user.role;
}

document.getElementById("logoutButton").addEventListener("click", function () {
    clearSession();
    window.location.href = "index.html";
});
