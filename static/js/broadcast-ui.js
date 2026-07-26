/* ==========================================================================
   Broadcast Console — UI controller
   This file is purely presentational. It does not touch WebRTC/WebSocket
   logic, does not redefine STREAM_ID, and does not call anything in
   websocket.js or broadcast.js. It only reacts to clicks/DOM state and
   exposes a small `window.BroadcastUI` API those files can call into
   (e.g. BroadcastUI.setStatus('live')) to keep the console in sync with
   the real stream state.
   ========================================================================== */

(function () {
    "use strict";

    const root = document.documentElement;
    const $ = (sel, ctx) => (ctx || document).querySelector(sel);
    const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

    /* ------------------------------------------------------------------ */
    /* Theme                                                               */
    /* ------------------------------------------------------------------ */

    const THEME_KEY = "broadcast-ui-theme";

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);
        try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    }

    function initTheme() {
        let saved = null;
        try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
        if (saved === "dark" || saved === "light") {
            applyTheme(saved);
        } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
            applyTheme("light");
        }
    }

    const themeToggle = $("#themeToggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
            applyTheme(next);
        });
    }

    initTheme();

    /* ------------------------------------------------------------------ */
    /* Sidebar collapse / mobile drawer                                    */
    /* ------------------------------------------------------------------ */

    const sidebar = $("#sidebar");
    const sidebarToggle = $("#sidebarToggle");
    const mobileNavToggle = $("#mobileNavToggle");

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", () => {
            const collapsed = sidebar.getAttribute("data-collapsed") === "true";
            sidebar.setAttribute("data-collapsed", String(!collapsed));
            sidebarToggle.setAttribute("aria-expanded", String(collapsed));
        });
    }

    if (mobileNavToggle && sidebar) {
        mobileNavToggle.addEventListener("click", () => {
            const open = sidebar.getAttribute("data-mobile-open") === "true";
            sidebar.setAttribute("data-mobile-open", String(!open));
        });

        document.addEventListener("click", (e) => {
            if (window.innerWidth > 880) return;
            if (sidebar.getAttribute("data-mobile-open") !== "true") return;
            if (sidebar.contains(e.target) || mobileNavToggle.contains(e.target)) return;
            sidebar.setAttribute("data-mobile-open", "false");
        });
    }

    /* ------------------------------------------------------------------ */
    /* Side panel show/hide + tabs                                         */
    /* ------------------------------------------------------------------ */

    const sidePanel = $("#sidePanel");
    const panelToggle = $("#panelToggle");

    if (panelToggle && sidePanel) {
        panelToggle.addEventListener("click", () => {
            sidePanel.classList.toggle("is-hidden");
        });
    }

    $$(".panel-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            $$(".panel-tab").forEach((t) => t.classList.remove("is-active"));
            tab.classList.add("is-active");

            const target = tab.getAttribute("data-tab");
            $$("[data-tab-content]").forEach((panel) => {
                panel.hidden = panel.getAttribute("data-tab-content") !== target;
            });
        });
    });

    /* ------------------------------------------------------------------ */
    /* Visibility segmented control                                        */
    /* ------------------------------------------------------------------ */

    const segmented = $("#visibilitySegmented");
    if (segmented) {
        segmented.addEventListener("click", (e) => {
            const btn = e.target.closest(".segmented-btn");
            if (!btn) return;
            $$(".segmented-btn", segmented).forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
        });
    }

    /* ------------------------------------------------------------------ */
    /* Camera / Share Screen visual state (does not intercept the click —
       broadcast.js still receives the same click event to run the real
       getUserMedia / getDisplayMedia logic)                               */
    /* ------------------------------------------------------------------ */

    ["cameraBtn", "screenBtn"].forEach((id) => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener("click", () => btn.classList.toggle("is-on"));
        }
    });

    const placeholder = $("#videoPlaceholder");
    const video = $("#localVideo");
    if (video && placeholder) {
        video.addEventListener("loadedmetadata", () => { placeholder.style.display = "none"; });
        video.addEventListener("emptied", () => { placeholder.style.display = ""; });
    }

    /* ------------------------------------------------------------------ */
    /* Stream ID display (reads the STREAM_ID global already defined       */
    /* inline in broadcast.html — never redeclared here)                   */
    /* ------------------------------------------------------------------ */

    const idSlots = $$("[data-stream-id]");
    const idCopySlots = $$("[data-stream-id-copy]");
    if (typeof STREAM_ID !== "undefined" && STREAM_ID) {
        idSlots.forEach((el) => { el.textContent = STREAM_ID; });
        idCopySlots.forEach((el) => { el.textContent = STREAM_ID; });
    } else {
        idSlots.forEach((el) => { el.textContent = "—"; });
    }

    /* ------------------------------------------------------------------ */
    /* Device settings modal                                               */
    /* ------------------------------------------------------------------ */

    const deviceModalOverlay = $("#deviceModalOverlay");
    const deviceSettingsBtn = $("#deviceSettingsBtn");
    const deviceModalClose = $("#deviceModalClose");
    const deviceModalCancel = $("#deviceModalCancel");
    const deviceModalSave = $("#deviceModalSave");
    const cameraSelect = $("#cameraSelect");
    const micSelect = $("#micSelect");

    function openDeviceModal() {
        if (!deviceModalOverlay) return;
        deviceModalOverlay.hidden = false;
        populateDevices();
    }

    function closeDeviceModal() {
        if (!deviceModalOverlay) return;
        deviceModalOverlay.hidden = true;
    }

    async function populateDevices() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            if (cameraSelect) cameraSelect.innerHTML = "<option>Not supported in this browser</option>";
            if (micSelect) micSelect.innerHTML = "<option>Not supported in this browser</option>";
            return;
        }
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const cams = devices.filter((d) => d.kind === "videoinput");
            const mics = devices.filter((d) => d.kind === "audioinput");

            fillSelect(cameraSelect, cams, "Camera");
            fillSelect(micSelect, mics, "Microphone");
        } catch (err) {
            if (cameraSelect) cameraSelect.innerHTML = "<option>Unable to list devices</option>";
            if (micSelect) micSelect.innerHTML = "<option>Unable to list devices</option>";
        }
    }

    function fillSelect(selectEl, devices, fallbackLabel) {
        if (!selectEl) return;
        if (!devices.length) {
            selectEl.innerHTML = `<option>No ${fallbackLabel.toLowerCase()} found</option>`;
            return;
        }
        selectEl.innerHTML = devices
            .map((d, i) => `<option value="${d.deviceId}">${d.label || fallbackLabel + " " + (i + 1)}</option>`)
            .join("");
    }

    if (deviceSettingsBtn) deviceSettingsBtn.addEventListener("click", openDeviceModal);
    if (deviceModalClose) deviceModalClose.addEventListener("click", closeDeviceModal);
    if (deviceModalCancel) deviceModalCancel.addEventListener("click", closeDeviceModal);
    if (deviceModalSave) {
        deviceModalSave.addEventListener("click", () => {
            const chosen = {
                cameraId: cameraSelect ? cameraSelect.value : null,
                micId: micSelect ? micSelect.value : null,
            };
            document.dispatchEvent(new CustomEvent("broadcastui:devices-selected", { detail: chosen }));
            closeDeviceModal();
        });
    }
    if (deviceModalOverlay) {
        deviceModalOverlay.addEventListener("click", (e) => {
            if (e.target === deviceModalOverlay) closeDeviceModal();
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && deviceModalOverlay && !deviceModalOverlay.hidden) closeDeviceModal();
    });

    /* ------------------------------------------------------------------ */
    /* Public API — call these from broadcast.js / websocket.js to keep    */
    /* the console UI in sync with real stream state.                      */
    /* ------------------------------------------------------------------ */

    const statusPill = $("#statusPill");
    const statusText = statusPill ? $(".status-text", statusPill) : null;
    const hudDuration = $("#hudDuration");
    const hudViewers = $("#hudViewers");
    const hudBitrate = $("#hudBitrate");
    const metaResolution = $("#metaResolution");

    const STATUS_LABELS = { preparing: "Preparing", live: "Live", offline: "Offline" };
    let durationTimer = null;
    let durationSeconds = 0;

    function formatDuration(total) {
        const h = String(Math.floor(total / 3600)).padStart(2, "0");
        const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
        const s = String(Math.floor(total % 60)).padStart(2, "0");
        return `${h}:${m}:${s}`;
    }

    function setStatus(status) {
        if (!statusPill) return;
        statusPill.setAttribute("data-status", status);
        if (statusText) statusText.textContent = STATUS_LABELS[status] || status;
        document.body.setAttribute("data-stream-status", status);

        if (status === "live" && !durationTimer) {
            durationTimer = setInterval(() => {
                durationSeconds += 1;
                if (hudDuration) hudDuration.textContent = formatDuration(durationSeconds);
            }, 1000);
        }
        if (status !== "live" && durationTimer) {
            clearInterval(durationTimer);
            durationTimer = null;
        }
    }

    function setDuration(seconds) {
        durationSeconds = seconds;
        if (hudDuration) hudDuration.textContent = formatDuration(seconds);
    }

    function setViewerCount(count) {
        if (hudViewers) hudViewers.textContent = String(count);
    }

    function setBitrate(kbps) {
        if (hudBitrate) hudBitrate.textContent = kbps ? `${kbps} kbps` : "—";
    }

    function setResolution(label) {
        if (metaResolution) metaResolution.textContent = label || "—";
    }

    window.BroadcastUI = {
        setStatus,
        setDuration,
        setViewerCount,
        setBitrate,
        setResolution,
    };
})();