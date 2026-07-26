document.addEventListener("DOMContentLoaded", function () {
    const uploadBtn = document.getElementById("uploadBtn");
    const uploadModal = document.getElementById("uploadModal");
    const closeUpload = document.querySelector(".close-upload");

    uploadBtn.addEventListener("click", function () {
        uploadModal.classList.add("show");
    });

    closeUpload.addEventListener("click", function () {
        uploadModal.classList.remove("show");
    });

    window.addEventListener("click", function (e) {
        if (e.target === uploadModal) {
            uploadModal.classList.remove("show");
        }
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