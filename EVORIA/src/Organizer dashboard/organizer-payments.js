const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("paymentsTableBody");
    const currentUser = JSON.parse(localStorage.getItem("evoria_user") || "{}");

    const getValidToken = () => {
        const t = localStorage.getItem("token");
        return (t && t !== "null" && t !== "undefined" && t.length > 10) ? t : null;
    };

    const headers = () => {
        const validToken = getValidToken();
        return {
            "Content-Type": "application/json",
            ...(validToken ? { "Authorization": `Bearer ${validToken}` } : {})
        };
    };

    function isMyEvent(e) {
        if (!currentUser || !currentUser.email) return true;
        const myEmail = currentUser.email.toLowerCase();
        if (e.organizerEmail && e.organizerEmail.toLowerCase() === myEmail) return true;
        if (e.organizerId && currentUser.id && String(e.organizerId) === String(currentUser.id)) return true;
        if (e.organizerName && currentUser.fullName && e.organizerName.toLowerCase() === currentUser.fullName.toLowerCase()) return true;
        return false;
    }

    async function loadPayments() {
        if (!tbody) return;

        // Load all events (DB + localStorage)
        let dbEvents = [];
        try {
            const eRes = await fetch(`${API_BASE_URL}/events`);
            if (eRes.ok) dbEvents = await eRes.json();
        } catch (err) {}

        const localRaw = localStorage.getItem("evoria_events");
        let localEvents = [];
        if (localRaw) {
            try { localEvents = JSON.parse(localRaw); } catch (e) {}
        }

        const combinedMap = new Map();
        dbEvents.forEach(e => combinedMap.set(String(e.id), e));
        localEvents.forEach(e => combinedMap.set(String(e.id), e));
        const allEvents = Array.from(combinedMap.values());

        const myEvents = allEvents.filter(isMyEvent);
        const myEventTitles = new Set(myEvents.map(e => (e.title || "").toLowerCase().trim()));
        const myEventIds = new Set(myEvents.map(e => String(e.id)));

        // Load payments (DB)
        let payments = [];
        try {
            let response = await fetch(`${API_BASE_URL}/payments`, { headers: headers() });
            if (!response.ok) response = await fetch(`${API_BASE_URL}/payments`);
            if (response.ok) payments = await response.json();
        } catch (err) {
            console.warn("Payments fetch error:", err);
        }

        // Also pick up locally saved payment receipts
        const localReceiptKeys = Object.keys(localStorage).filter(k => k.startsWith("evoria_paid_"));
        localReceiptKeys.forEach(key => {
            try {
                const r = JSON.parse(localStorage.getItem(key));
                if (r) {
                    const bookingId = key.replace("evoria_paid_", "");
                    payments.push({
                        id: r.paymentId || `LOCAL-${bookingId}`,
                        transactionId: r.transactionId,
                        bookingId,
                        eventTitle: r.eventName || r.eventTitle,
                        amount: r.amount,
                        paymentMethod: "CREDIT_CARD",
                        paymentDate: r.date,
                        paymentStatus: "SUCCESS"
                    });
                }
            } catch (e) {}
        });

        // Filter: payments strictly for THIS organizer's events only
        const myPayments = payments.filter(p => {
            const title = (p.eventTitle || p.eventName || "").toLowerCase().trim();
            const eid = String(p.eventId || "");
            if (title && myEventTitles.has(title)) return true;
            if (eid && myEventIds.has(eid)) return true;
            return false;
        });

        // Revenue summary
        let totalRevenue = 0;
        myPayments.forEach(p => { totalRevenue += Number(p.amount || 89); });

        const revElem = document.getElementById("totalRevenueVal");
        const txnElem = document.getElementById("totalTransactionsVal");
        if (revElem) revElem.textContent = `₹${totalRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
        if (txnElem) txnElem.textContent = myPayments.length;

        if (!myPayments.length) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">No payment records found for your events yet.</td></tr>`;
            return;
        }

        tbody.innerHTML = myPayments.map(p => `
            <tr>
                <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">PAY-${p.id || p.paymentId}</code></td>
                <td><code style="font-family:'JetBrains Mono'; font-size:12px; color:var(--text-muted);">${p.transactionId || 'TXN-RECORD'}</code></td>
                <td style="font-weight:700;">#${p.bookingId || '—'}</td>
                <td style="font-weight:700;">${p.eventTitle || p.eventName || '—'}</td>
                <td style="font-weight:800; color:var(--emerald);">₹${p.amount || 89}</td>
                <td>${p.paymentMethod || 'CREDIT_CARD'}</td>
                <td>${p.paymentDate ? String(p.paymentDate).split('T')[0] : 'Just now'}</td>
                <td><span class="badge-paid">${(p.paymentStatus || 'SUCCESS').toUpperCase()}</span></td>
            </tr>
        `).join("");
    }

    loadPayments();
});
