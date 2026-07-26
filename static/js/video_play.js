// Minimal JS: toggle subscribe button, chip active state
document.addEventListener('DOMContentLoaded', function () {
    var subscribeBtn = document.querySelector('.subscribe-btn');
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', function () {
            if (this.textContent.trim() === 'Subscribe') {
                this.textContent = 'Subscribed';
                this.style.background = '#f2f2f2';
                this.style.color = '#0f0f0f';
            } else {
                this.textContent = 'Subscribe';
                this.style.background = '#0f0f0f';
                this.style.color = '#fff';
            }
        });
    }

    document.querySelectorAll('.chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
            document.querySelectorAll('.chip').forEach(function (c) {
                c.classList.remove('active');
            });
            this.classList.add('active');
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
});

fetch("/upload-video-check/")
    .then(response => response.json())
    .then(data => {

        if (data.status === "login_required") {
            loginPopup.style.display = "block";
        }

        else if (data.status === "create_channel") {
            createChannelPopup.style.display = "block";
        }

        else if (data.status === "upload_video") {
            uploadVideoPopup.style.display = "block";
        }

    });




