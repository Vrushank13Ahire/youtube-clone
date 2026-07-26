// Clear search input
document.getElementById('clearBtn').addEventListener('click', function () {
    var input = document.getElementById('searchInput');
    input.value = '';
    input.focus();
});

// Filter chip interaction
var chips = document.querySelectorAll('.chip');
var results = document.querySelectorAll('#resultsList .result');

chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        var filter = chip.getAttribute('data-filter');

        results.forEach(function (r) {
            if (filter === 'all') {
                r.style.display = 'flex';
            } else if (r.classList.contains('ad-result')) {
                // ads only show under "All"
                r.style.display = 'none';
            } else if (filter === 'videos') {
                r.style.display = (r.dataset.type === 'videos') ? 'flex' : 'none';
            } else {
                // no matching sample data for other filters -> hide non-ad results
                r.style.display = 'none';
            }
        });
    });
});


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


// Simple enter-to-search stub
document.getElementById('searchInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
        e.preventDefault();
    }
});
