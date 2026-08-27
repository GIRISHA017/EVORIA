const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("couponsGrid");

    const modal = document.getElementById("couponModal");
    const modalTitle = document.getElementById("modalTitle");
    const openBtn = document.getElementById("openCouponModalBtn");
    const closeBtn = document.getElementById("closeCouponModalBtn");
    const form = document.getElementById("couponForm");

    let allCoupons = [];

    const getValidToken = () => {
        const t = localStorage.getItem("token");
        return (t && t !== "null" && t !== "undefined" && t.length > 10) ? t : null;
    };

    const headers = () => {
        const token = getValidToken();
        return {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
        };
    };

    async function loadCoupons() {
        if (!grid) return;

        let dbCoupons = [];
        try {
            let response = await fetch(`${API_BASE_URL}/coupons`, { headers: headers() });
            if (!response.ok) {
                response = await fetch(`${API_BASE_URL}/coupons`);
            }
            if (response.ok) {
                dbCoupons = await response.json();
            }
        } catch (err) {
            console.warn("Coupons fetch error:", err);
        }

        const rawLocal = localStorage.getItem("evoria_coupons");
        let localCoupons = [];
        if (rawLocal) {
            try { localCoupons = JSON.parse(rawLocal); } catch (e) {}
        }

        const defaultSeedCoupons = [
            { id: 1, couponCode: "EVORIA20", discountPercentage: 20, minimumPurchaseAmount: 50, expiryDate: "2026-12-31", active: true },
            { id: 2, couponCode: "WELCOME10", discountPercentage: 10, minimumPurchaseAmount: 30, expiryDate: "2026-12-31", active: true },
            { id: 3, couponCode: "VIP50", discountPercentage: 50, minimumPurchaseAmount: 100, expiryDate: "2026-12-31", active: true }
        ];

        const couponMap = new Map();
        defaultSeedCoupons.forEach(c => couponMap.set(String(c.id), c));
        dbCoupons.forEach(c => couponMap.set(String(c.id || c.couponId), c));
        localCoupons.forEach(c => couponMap.set(String(c.id || c.couponId), c));

        allCoupons = Array.from(couponMap.values());

        renderCoupons();
    }

    function renderCoupons() {
        if (!grid) return;
        if (!allCoupons.length) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-muted); background:var(--bg-card); border:1px dashed var(--border-card); border-radius:16px;">No coupons registered in database.</div>`;
            return;
        }

        grid.innerHTML = allCoupons.map(c => {
            const id = c.id || c.couponId;
            const active = c.active !== false;
            const code = c.couponCode || c.code || "COUPON";
            const pct = c.discountPercentage || 10;
            const minAmt = c.minimumPurchaseAmount || 50;
            const exp = c.expiryDate || "2026-12-31";

            return `
                <div class="coupon-card">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="coupon-code">${code}</span>
                        <span class="${active ? 'badge-active' : 'badge-inactive'}">${active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div style="font-size:16px; font-weight:700; margin-top:8px;">${pct}% OFF Event Tickets</div>
                    <div style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">Min Purchase: ₹${minAmt} • Expires: ${exp}</div>
                    
                    <div style="display:flex; gap:8px; margin-top:12px; border-top:1px dashed var(--border-card); padding-top:12px;">
                        <button onclick="toggleCouponStatus(${id}, ${!active})" style="padding:6px 12px; border-radius:6px; border:1px solid var(--border-card); background:rgba(255,255,255,0.05); color:#FFF; font-size:12px; font-weight:700; cursor:pointer; flex:1;">
                            ${active ? '<i class="fa-solid fa-ban"></i> Deactivate' : '<i class="fa-solid fa-circle-check"></i> Activate'}
                        </button>
                        <button onclick="editCoupon(${id})" style="padding:6px 12px; border-radius:6px; border:1px solid var(--border-card); background:rgba(139,92,246,0.15); color:var(--primary-light); font-size:12px; font-weight:700; cursor:pointer;"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteCoupon(${id})" style="padding:6px 12px; border-radius:6px; border:1px solid rgba(244,63,94,0.3); background:rgba(244,63,94,0.15); color:var(--rose); font-size:12px; font-weight:700; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `;
        }).join("");
    }

    function openModalForCreate() {
        if (!modal) return;
        form.reset();
        document.getElementById("couponId").value = "";
        modalTitle.textContent = "Create New Coupon";
        modal.classList.add("active");
    }

    window.editCoupon = function(id) {
        const c = allCoupons.find(item => String(item.id || item.couponId) === String(id));
        if (!c || !modal) return;

        document.getElementById("couponId").value = id;
        document.getElementById("couponCode").value = c.couponCode || "";
        document.getElementById("discountPercentage").value = c.discountPercentage || 10;
        document.getElementById("minimumPurchaseAmount").value = c.minimumPurchaseAmount || 50;
        document.getElementById("expiryDate").value = c.expiryDate || "2026-12-31";
        document.getElementById("couponActive").value = String(c.active !== false);

        modalTitle.textContent = "Edit Coupon";
        modal.classList.add("active");
    };

    window.toggleCouponStatus = async function(id, newStatus) {
        const idx = allCoupons.findIndex(item => String(item.id || item.couponId) === String(id));
        if (idx !== -1) {
            allCoupons[idx].active = newStatus;
            try {
                await fetch(`${API_BASE_URL}/coupons/${id}`, {
                    method: "PUT",
                    headers: headers(),
                    body: JSON.stringify(allCoupons[idx])
                });
            } catch (e) {}
            localStorage.setItem("evoria_coupons", JSON.stringify(allCoupons));
            renderCoupons();
        }
    };

    window.deleteCoupon = async function(id) {
        if (!confirm("Are you sure you want to delete this coupon?")) return;

        try {
            const response = await fetch(`${API_BASE_URL}/coupons/${id}`, {
                method: "DELETE",
                headers: headers()
            });
            if (response.ok) alert("Coupon deleted successfully!");
        } catch (err) {
            console.warn("Backend coupon delete fallback:", err);
        }

        allCoupons = allCoupons.filter(c => String(c.id || c.couponId) !== String(id));
        localStorage.setItem("evoria_coupons", JSON.stringify(allCoupons));
        alert("Coupon deleted successfully!");
        renderCoupons();
    };

    if (openBtn) openBtn.addEventListener("click", openModalForCreate);
    if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.remove("active"));

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const id = document.getElementById("couponId").value;
            const code = document.getElementById("couponCode").value.trim().toUpperCase();
            const discount = Number(document.getElementById("discountPercentage").value);
            const minAmount = Number(document.getElementById("minimumPurchaseAmount").value);
            const expiry = document.getElementById("expiryDate").value;
            const active = document.getElementById("couponActive").value === "true";

            const payload = {
                id: id ? Number(id) : Date.now(),
                couponCode: code,
                discountPercentage: discount,
                minimumPurchaseAmount: minAmount,
                expiryDate: expiry,
                active
            };

            try {
                const method = id ? "PUT" : "POST";
                const url = id ? `${API_BASE_URL}/coupons/${id}` : `${API_BASE_URL}/coupons`;

                const response = await fetch(url, {
                    method: method,
                    headers: headers(),
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert(id ? "Coupon updated in database!" : "New coupon created & saved to database!");
                }
            } catch (err) {
                console.warn("Backend coupon save fallback:", err);
            }

            const rawLocal = localStorage.getItem("evoria_coupons");
            let list = [];
            if (rawLocal) {
                try { list = JSON.parse(rawLocal); } catch (e) {}
            }
            if (id) {
                const idx = list.findIndex(c => String(c.id || c.couponId) === String(id));
                if (idx !== -1) list[idx] = payload;
                else list.push(payload);
            } else {
                list.push(payload);
            }
            localStorage.setItem("evoria_coupons", JSON.stringify(list));

            alert(id ? "Coupon updated successfully!" : "New coupon created successfully!");
            modal.classList.remove("active");
            form.reset();
            loadCoupons();
        });
    }

    loadCoupons();
});
