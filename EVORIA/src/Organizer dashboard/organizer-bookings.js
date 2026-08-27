const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const tbody = document.getElementById("bookingsTableBody");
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

    async function loadBookings() {
        if (!tbody) return;

        let allEvents = [];
        try {
            const eRes = await fetch(`${API_BASE_URL}/events`);
            if (eRes.ok) allEvents = await eRes.json();
        } catch (err) {}

        const localRaw = localStorage.getItem("evoria_events");
        if (localRaw) {
            try {
                const arr = JSON.parse(localRaw);
                arr.forEach(le => {
                    if (!allEvents.some(e => String(e.id) === String(le.id))) {
                        allEvents.push(le);
                    }
                });
            } catch (e) {}
        }

        const myEvents = allEvents.filter(isMyEvent);
        const myEventTitles = new Set(myEvents.map(e => (e.title || "").toLowerCase().trim()));
        const myEventIds = new Set(myEvents.map(e => String(e.id)));
        const myEmail = (currentUser?.email || "").toLowerCase().trim();

        let dbBookings = [];
        try {
            const response = await fetch(`${API_BASE_URL}/bookings`, { headers: headers() });
            if (response.ok) {
                dbBookings = await response.json();
            }
        } catch (err) {
            console.warn("Bookings fetch error:", err);
        }

        // Merge locally saved bookings from localStorage
        const localBookingsRaw = localStorage.getItem("evoria_bookings");
        let localBookings = [];
        if (localBookingsRaw) {
            try { localBookings = JSON.parse(localBookingsRaw); } catch (e) {}
        }

        const bookingMap = new Map();
        localBookings.forEach(b => bookingMap.set(String(b.bookingId || b.id), b));
        dbBookings.forEach(b => bookingMap.set(String(b.bookingId || b.id), b));

        const allBookings = Array.from(bookingMap.values());

        // Filter: bookings strictly for THIS organizer's events only
        let myBookings = allBookings.filter(b => {
            const title = (b.eventTitle || b.eventName || "").toLowerCase().trim();
            const eid = String(b.eventId || "");
            const bookingOrgEmail = (b.organizerEmail || "").toLowerCase().trim();

            if (myEventTitles.has(title)) return true;
            if (eid && myEventIds.has(eid)) return true;
            if (myEmail && bookingOrgEmail && bookingOrgEmail === myEmail) return true;

            return false;
        });

        if (!myBookings || !myBookings.length) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">No bookings recorded for your events yet.</td></tr>`;
            return;
        }

        tbody.innerHTML = myBookings.map(b => {
            const status = b.bookingStatus || b.status || "BOOKED";
            const isCancelled = status === "CANCELLED";
            const badgeClass = isCancelled ? "badge-cancelled" : "badge-booked";

            return `
                <tr>
                    <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${b.bookingId || b.id}</code></td>
                    <td style="font-weight:700;">${b.eventTitle || b.eventName || 'EVORIA Event Ticket'}</td>
                    <td>${b.userName || 'Verified Guest'}</td>
                    <td>${b.userEmail || 'guest@evoria.com'}</td>
                    <td>${b.ticketCount || 1}</td>
                    <td style="font-weight:800; color:var(--amber);">₹${b.totalAmount || 89}</td>
                    <td><span class="badge ${badgeClass}">${status}</span></td>
                    <td>
                        ${!isCancelled ? `<button class="btn-sm-danger" onclick="cancelBooking(${b.bookingId || b.id})"><i class="fa-solid fa-xmark"></i> Cancel</button>` : '<span style="font-size:12px; color:var(--text-muted);">Cancelled</span>'}
                    </td>
                </tr>
            `;
        }).join("");
    }

    window.cancelBooking = async function(id) {
        if (!confirm("Are you sure you want to cancel this booking?")) return;

        try {
            const response = await fetch(`${API_BASE_URL}/bookings/cancel/${id}`, {
                method: "PUT",
                headers: headers()
            });

            if (response.ok) {
                alert("Booking cancelled successfully.");
            }
        } catch (err) {
            console.warn("Backend cancellation error:", err);
        }

        const rawLocal = localStorage.getItem("evoria_bookings");
        if (rawLocal) {
            try {
                let list = JSON.parse(rawLocal);
                list = list.map(b => (String(b.id) === String(id) || String(b.bookingId) === String(id)) ? { ...b, bookingStatus: "CANCELLED" } : b);
                localStorage.setItem("evoria_bookings", JSON.stringify(list));
            } catch (e) {}
        }
        alert("Booking status updated to CANCELLED.");
        loadBookings();
    };

    loadBookings();
});
