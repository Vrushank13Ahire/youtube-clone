// viewer_ui.js
// Cosmetic / interaction layer for the YouTube-style viewer page.
// Does not touch STREAM_ID, connectViewer(), or any websocket logic —
// those stay exactly as defined in websocket.js / viewer.js.
// Every button below is a placeholder handler: swap the TODO section
// for a real fetch() call to your Django endpoint whenever you wire one up.

document.addEventListener('DOMContentLoaded', () => {

    // ---------- Subscribe toggle ----------
    const subscribeBtn = document.getElementById('subscribeBtn');
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', () => {
            // TODO: POST to your subscribe/unsubscribe url, then flip the class
            // only after a successful response.
            const subscribed = subscribeBtn.classList.toggle('is-subscribed');
            subscribeBtn.textContent = subscribed ? 'Subscribed' : 'Subscribe';
        });
    }

    // ---------- Like / dislike toggle ----------
    const likeBtn = document.getElementById('likeBtn');
    const dislikeBtn = document.getElementById('dislikeBtn');
    const likeCount = document.getElementById('likeCount');

    if (likeBtn && likeCount) {
        const baseCount = parseInt(likeCount.textContent, 10) || 0;
        let liked = false;

        likeBtn.addEventListener('click', () => {
            // TODO: POST to your like endpoint
            liked = !liked;
            if (dislikeBtn) dislikeBtn.classList.remove('is-liked');
            likeBtn.classList.toggle('is-liked', liked);
            likeCount.textContent = baseCount + (liked ? 1 : 0);
        });
    }

    if (dislikeBtn) {
        dislikeBtn.addEventListener('click', () => {
            // TODO: POST to your dislike endpoint
            const disliked = dislikeBtn.classList.toggle('is-liked');
            if (disliked && likeBtn) {
                likeBtn.classList.remove('is-liked');
            }
        });
    }

    // ---------- Share ----------
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(window.location.href);
                const original = shareBtn.innerHTML;
                shareBtn.innerHTML = 'Link copied';
                setTimeout(() => { shareBtn.innerHTML = original; }, 1800);
            } catch (err) {
                // Clipboard API unavailable — fail silently, button still visible.
            }
        });
    }

    // ---------- Save ----------
    const saveBtn = document.getElementById('saveBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            // TODO: POST to your save-to-playlist endpoint
            saveBtn.classList.toggle('is-saved');
        });
    }

    // ---------- Viewer count ----------
    // Call window.updateViewerCount(n) from viewer.js whenever a fresh count
    // arrives over the websocket, e.g. inside your onmessage handler.
    const viewerEl = document.getElementById('viewerCount');

    window.updateViewerCount = function (count) {
        if (!viewerEl) return;
        viewerEl.textContent = `${Number(count).toLocaleString()} watching now`;
    };
});