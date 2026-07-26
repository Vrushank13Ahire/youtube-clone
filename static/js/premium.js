// =========================================================
// YouTube Premium (clone) — shared script
// Used by: index.html, plans.html, confirm.html
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    initFaqAccordion();
    initPlanSelection();
    initCheckoutForm();
    initPlanButtons();
});


let navVisible = false;
function toggleNav() {
    navVisible = !navVisible;
    document.getElementById('sidebar').style.width = navVisible ? '250px' : '0';
}



/* ---------- FAQ accordion (index.html) ---------- */
function initFaqAccordion() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach((item) => {
        const q = item.querySelector(".faq-q");
        if (!q) return;
        q.addEventListener("click", () => {
            const wasOpen = item.classList.contains("open");
            items.forEach((i) => i.classList.remove("open"));
            if (!wasOpen) item.classList.add("open");
        });
    });
}

/* ---------- "Get Premium" / "Choose plan" buttons on index.html ---------- 
function initPlanButtons() {
    document.querySelectorAll("[data-plan-link]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const plan = btn.getAttribute("data-plan-link") || "individual";
            window.location.href = `plans.html?plan=${encodeURIComponent(plan)}`;
        });
    });
}*/

/* ---------- Plan selection on plans.html ---------- */
function initPlanSelection() {
    const options = document.querySelectorAll(".plan-option");
    if (!options.length) return;

    const priceEl = document.getElementById("summaryPrice");
    const nameEl = document.getElementById("summaryPlanName");
    const totalEl = document.getElementById("summaryTotal");

    const params = new URLSearchParams(window.location.search);
    const requested = params.get("plan");

    function select(option) {
        options.forEach((o) => o.classList.remove("selected"));
        option.classList.add("selected");
        const name = option.getAttribute("data-name");
        const price = option.getAttribute("data-price");
        if (nameEl) nameEl.textContent = name;
        if (priceEl) priceEl.textContent = price;
        if (totalEl) totalEl.textContent = price;
    }

    let initial = options[0];
    if (requested) {
        const match = Array.from(options).find(
            (o) => o.getAttribute("data-id") === requested
        );
        if (match) initial = match;
    }
    select(initial);

    options.forEach((option) => {
        option.addEventListener("click", () => select(option));
        option.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                select(option);
            }
        });
    });
}

/* ---------- Checkout form on plans.html ---------- */
function initCheckoutForm() {
    const form = document.getElementById("checkoutForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const selected = document.querySelector(".plan-option.selected");
        const planName = selected ? selected.getAttribute("data-name") : "Premium Individual";
        const planPrice = selected ? selected.getAttribute("data-price") : "$13.99/month";

        // Stash a mock order summary for the confirmation page
        sessionStorage.setItem(
            "ytpOrder",
            JSON.stringify({
                plan: planName,
                price: planPrice,
                email: (document.getElementById("email") || {}).value || "you@example.com",
            })
        );

        window.location.href = "confirm.html";
    });
}

/* ---------- Populate confirm.html from the mock order ---------- 
function loadOrderSummary() {
    const el = document.getElementById("orderSummary");
    if (!el) return;

    let order;
    try {
        order = JSON.parse(sessionStorage.getItem("ytpOrder"));
    } catch (err) {
        order = null;
    }

    if (!order) {
        order = { plan: "Premium Individual", price: "$13.99/month", email: "you@example.com" };
    }

    el.innerHTML = `
    <div class="row"><span class="muted">Plan</span><span>${order.plan}</span></div>
    <div class="row"><span class="muted">Price</span><span>${order.price}</span></div>
    <div class="row"><span class="muted">Billed to</span><span>${order.email}</span></div>
    <div class="row"><span class="muted">Next billing date</span><span>${nextMonthDate()}</span></div>
  `;
}

function nextMonthDate() {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

// Run confirm-page population if that element exists
document.addEventListener("DOMContentLoaded", loadOrderSummary);*/


/*
const CREATE_ORDER_URL = "{% url 'Premium:create_order' %}";

document.getElementById("pay-button").onclick = function () {
    fetch(CREATE_ORDER_URL, {
        method: "POST",
        headers: {
            "X-CSRFToken": "{{ csrf_token }}"
        }
    })

        .then(response => response.json())
        .then(data => {

            if (!data.success) {
                alert("Unable to create order.");
                return;
            }

            var options = {
                key: data.key,
                amount: data.amount,
                currency: data.currency,
                name: "YourTube",
                description: data.plan + " Premium",
                order_id: data.order_id,
                handler: function (response) {
                    fetch("{% url 'Premium:verify_payment' %}", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "X-CSRFToken": "{{ csrf_token }}"
                        },

                        body: JSON.stringify({
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature
                        })
                    })
                        .then(res => res.json())

                        .then(result => {

                            if (result.success) {
                                window.location.href = result.redirect_url;
                            }
                            else {
                                alert(result.message);
                            }
                        });
                }
            };
            var rzp = new Razorpay(options);
            rzp.open();
        });
};
*/
