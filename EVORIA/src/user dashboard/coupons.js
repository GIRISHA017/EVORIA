const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const container = document.getElementById("couponsContainer");

    const openBtn = document.getElementById("openAddCouponBtn");
    const closeBtn = document.getElementById("closeCouponModalBtn");
    const modal = document.getElementById("couponModal");
    const form = document.getElementById("addCouponForm");

    async function loadCoupons() {
        if (!container) return;

        try {
            const response = await fetch(`${API_BASE_URL}/coupons`);
            if (response.ok) {
                const coupons = await response.json();
                if (coupons) {
                    const activeCoupons = coupons.filter(c => c.active !== false);
                    if (activeCoupons.length > 0) {
                        container.innerHTML = "";
                        activeCoupons.forEach(coupon => {
                            container.appendChild(renderCouponCard(coupon));
                        });
                        return;
                    } else if (coupons.length > 0) {
                        container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-muted); background:var(--bg-card); border:1px dashed var(--border-card); border-radius:16px;">No active coupons available at this time.</div>`;
                        return;
                    }
                }
            }
        } catch (err) {
            console.warn("Backend coupons fetch offline:", err);
        }

        // Fallback default cards without copy code button
        container.innerHTML = `
            <div class="coupon-card">
              <div style="font-family:'JetBrains Mono'; font-size:22px; font-weight:800; color:var(--amber);">WELCOME10</div>
              <div style="font-size:14px; font-weight:700;">10% OFF Event Tickets</div>
              <div style="font-size:12px; color:var(--text-muted);">Min purchase ₹50</div>
            </div>
            <div class="coupon-card">
              <div style="font-family:'JetBrains Mono'; font-size:22px; font-weight:800; color:var(--amber);">EVORIA20</div>
              <div style="font-size:14px; font-weight:700;">20% OFF Special Pass</div>
              <div style="font-size:12px; color:var(--text-muted);">Min purchase ₹100</div>
            </div>
        `;
    }

    function renderCouponCard(c) {
        const card = document.createElement("div");
        card.className = "coupon-card";
        const code = c.couponCode || c.code || "COUPON";
        const pct = c.discountPercentage || 10;
        const minAmt = c.minimumPurchaseAmount || 50;

        card.innerHTML = `
            <div style="font-family:'JetBrains Mono'; font-size:22px; font-weight:800; color:var(--amber); letter-spacing:0.05em;">${code}</div>
            <div style="font-size:14px; font-weight:700;">${pct}% OFF Event Tickets</div>
            <div style="font-size:12px; color:var(--text-muted);">Min purchase ₹${minAmt}</div>
        `;

        return card;
    }

    loadCoupons();

    // Modal Events
    if (openBtn && modal) openBtn.addEventListener("click", () => modal.classList.add("active"));
    if (closeBtn && modal) closeBtn.addEventListener("click", () => modal.classList.remove("active"));

    // Save New Coupon to Backend MySQL DB
    if (form) {
        form.addEventListener("submit", async e => {
            e.preventDefault();
            const code = document.getElementById("newCouponCode").value.trim().toUpperCase();
            const discount = Number(document.getElementById("newDiscount").value);
            const minAmount = Number(document.getElementById("newMinAmount").value);

            if (!code || !discount) return;

            const payload = {
                couponCode: code,
                discountPercentage: discount,
                minimumPurchaseAmount: minAmount,
                expiryDate: "2026-12-31",
                active: true
            };

            let saved = false;
            try {
                const res = await fetch(`${API_BASE_URL}/coupons`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { "Authorization": `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify(payload)
                });
                if (res.ok) saved = true;
            } catch (err) {
                console.warn("Coupon save error:", err);
            }

            container.prepend(renderCouponCard(payload));
            modal.classList.remove("active");
            form.reset();
            alert(saved ? `Coupon '${code}' saved to database successfully!` : `Coupon '${code}' added!`);
        });
    }
});