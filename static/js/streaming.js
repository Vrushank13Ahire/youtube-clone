/* ==========================================================================
   Go live — Stream details UI
   Purely presentational: does not touch the form's action, method, or
   field names, and never calls preventDefault() on submit, so the POST
   to {% url 'LiveStreams:go_live' %} works exactly as before.
   ========================================================================== */

(function () {
    "use strict";

    const $ = (sel) => document.querySelector(sel);

    const titleInput = $("#id_title");
    const descriptionInput = $("#id_description");
    const categoryInput = $("#id_category");
    const fileInput = $("#id_thumbnail");

    /* ------------------------------------------------------------------ */
    /* Title character counter                                             */
    /* ------------------------------------------------------------------ */

    const titleCount = $("#titleCount");

    function updateTitleCount() {
        if (!titleInput || !titleCount) return;
        titleCount.textContent = String(titleInput.value.length);
    }

    if (titleInput) {
        titleInput.addEventListener("input", updateTitleCount);
        updateTitleCount();
    }

    /* ------------------------------------------------------------------ */
    /* Live preview panel — mirrors form fields as the user types           */
    /* ------------------------------------------------------------------ */

    const previewTitle = $("#previewTitle");
    const previewDescription = $("#previewDescription");
    const previewCategory = $("#previewCategory");
    const previewImg = $("#previewImg");
    const previewThumbEmpty = $("#previewThumbEmpty");

    function syncPreviewTitle() {
        if (!previewTitle || !titleInput) return;
        previewTitle.textContent = titleInput.value.trim() || "Your stream title will appear here";
    }

    function syncPreviewDescription() {
        if (!previewDescription || !descriptionInput) return;
        previewDescription.textContent =
            descriptionInput.value.trim() || "Your description will show up here so viewers know what to expect.";
    }

    function syncPreviewCategory() {
        if (!previewCategory || !categoryInput) return;
        const value = categoryInput.value.trim();
        if (value) {
            previewCategory.textContent = value;
            previewCategory.hidden = false;
        } else {
            previewCategory.hidden = true;
        }
    }

    if (titleInput) titleInput.addEventListener("input", syncPreviewTitle);
    if (descriptionInput) descriptionInput.addEventListener("input", syncPreviewDescription);
    if (categoryInput) categoryInput.addEventListener("input", syncPreviewCategory);

    /* ------------------------------------------------------------------ */
    /* Category quick-pick chips                                           */
    /* ------------------------------------------------------------------ */

    const chipRow = $("#categoryChips");
    if (chipRow && categoryInput) {
        chipRow.addEventListener("click", (e) => {
            const chip = e.target.closest(".chip");
            if (!chip) return;
            const value = chip.getAttribute("data-value") || "";
            categoryInput.value = value;
            syncPreviewCategory();

            chipRow.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-selected"));
            chip.classList.add("is-selected");
        });
    }

    /* ------------------------------------------------------------------ */
    /* Thumbnail upload: click-to-browse, drag & drop, dual preview         */
    /* ------------------------------------------------------------------ */

    const dropzone = $("#dropzone");
    const cardPreview = $("#thumbnailPreview");
    const cardEmptyState = $("#dropzoneEmpty");
    const removeBtn = $("#removeThumbnail");

    function showPreview(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target.result;

            if (cardPreview && cardEmptyState) {
                cardPreview.src = dataUrl;
                cardPreview.hidden = false;
                cardEmptyState.hidden = true;
            }
            if (previewImg && previewThumbEmpty) {
                previewImg.src = dataUrl;
                previewImg.hidden = false;
                previewThumbEmpty.hidden = true;
            }
            if (removeBtn) removeBtn.hidden = false;
        };
        reader.readAsDataURL(file);
    }

    function clearPreview() {
        if (cardPreview && cardEmptyState) {
            cardPreview.src = "";
            cardPreview.hidden = true;
            cardEmptyState.hidden = false;
        }
        if (previewImg && previewThumbEmpty) {
            previewImg.src = "";
            previewImg.hidden = true;
            previewThumbEmpty.hidden = false;
        }
        if (removeBtn) removeBtn.hidden = true;
    }

    if (fileInput) {
        fileInput.addEventListener("change", () => {
            const file = fileInput.files && fileInput.files[0];
            if (file) showPreview(file);
        });
    }

    if (removeBtn && fileInput) {
        removeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            fileInput.value = "";
            clearPreview();
        });
    }

    if (dropzone && fileInput) {
        ["dragenter", "dragover"].forEach((evt) => {
            dropzone.addEventListener(evt, (e) => {
                e.preventDefault();
                dropzone.classList.add("is-dragover");
            });
        });

        ["dragleave", "dragend"].forEach((evt) => {
            dropzone.addEventListener(evt, () => {
                dropzone.classList.remove("is-dragover");
            });
        });

        dropzone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropzone.classList.remove("is-dragover");
            const file = e.dataTransfer.files && e.dataTransfer.files[0];
            if (file && file.type.startsWith("image/")) {
                fileInput.files = e.dataTransfer.files;
                showPreview(file);
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /* Lightweight required-field highlighting (visual only — the browser's
       native `required` attribute still governs whether submit proceeds)  */
    /* ------------------------------------------------------------------ */

    const form = $("#goLiveForm");
    const formNote = $("#formNote");

    if (form) {
        form.addEventListener("submit", (e) => {
            const invalid = form.querySelector(":invalid");
            if (invalid) {
                invalid.classList.add("is-invalid");
                if (formNote) formNote.textContent = "Please fill in the required fields.";
                invalid.addEventListener("input", () => invalid.classList.remove("is-invalid"), { once: true });
            } else if (formNote) {
                formNote.textContent = "";
            }
            // No preventDefault: native validation + normal POST submit proceed as-is.
        });
    }
})();