
// Pop up for the Create Button 
const createBtn = document.getElementById("createBtn");
const popup = document.getElementById("createPopup");

createBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    popup.classList.toggle("show");
});

document.addEventListener("click", function () {
    popup.classList.remove("show");
});

popup.addEventListener("click", function (e) {
    e.stopPropagation();
});



// Pop up for the Profile Button 
const profileBtn = document.getElementById("profileBtn");
const profileDropdown = document.getElementById("profileDropdown");

if (profileBtn) {

    profileBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        profileDropdown.classList.toggle("active");
    });

    document.addEventListener("click", function () {
        profileDropdown.classList.remove("active");
    });

    profileDropdown.addEventListener("click", function (e) {
        e.stopPropagation();
    });
}

// Sidebar toggle — collapses on desktop, slides over on mobile.
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
        if (window.innerWidth <= 900) {
            sidebar.classList.toggle("force-open");
        } else {
            sidebar.classList.toggle("collapsed");
        }
    });

    document.addEventListener("click", (e) => {
        if (window.innerWidth > 900) return;
        if (
            sidebar.classList.contains("force-open") &&
            !sidebar.contains(e.target) &&
            !menuToggle.contains(e.target)
        ) {
            sidebar.classList.remove("force-open");
        }
    });
}

const navItems = document.querySelectorAll('.nav-group .nav-item');

navItems.forEach((item) => {
    item.addEventListener('click', (event) => {
        if (event.target.tagName === 'A') {
            // Remove the active class from any previously active elements
            navItems.forEach((item) => {
                item.classList.remove('active');
            });

            // Add the active class to the currently clicked element
            event.target.classList.add('active');
        }
    });
});


setTimeout(() => {
    document.querySelectorAll(".alert").forEach(alert => {
        alert.remove();
    });
}, 3000);
