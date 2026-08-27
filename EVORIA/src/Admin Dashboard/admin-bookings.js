const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("bookingsTableBody");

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

    async function loadBookings() {
        if (!tbody) return;

        let dbBookings = [];
        try {
            let response = await fetch(`${API_BASE_URL}/bookings`, { headers: headers() });
            if (!response.ok) {
                response = await fetch(`${API_BASE_URL}/bookings`);
            }
            if (response.ok) {
                dbBookings = await response.json();
            }
        } catch (err) {
            console.warn("Backend bookings fetch error:", err);
        }

        const rawLocal = localStorage.getItem("evoria_bookings");
        let localBookings = [];
        if (rawLocal) {
            try { localBookings = JSON.parse(rawLocal); } catch (e) {}
        }

        const defaultSeedBookings = [
            { id: 101, bookingId: 101, eventTitle: "Neon Symphony Electronic Night", userName: "Girisha Varshini J", userEmail: "girisha@evoria.com", ticketCount: 2, totalAmount: 178, bookingStatus: "CONFIRMED" },
            { id: 102, bookingId: 102, eventTitle: "Global AI & Web3 Innovators Summit", userName: "EVORIA Event Organizer", userEmail: "organizer@evoria.com", ticketCount: 1, totalAmount: 149, bookingStatus: "CONFIRMED" }
        ];

        const bookingMap = new Map();
        defaultSeedBookings.forEach(b => bookingMap.set(String(b.id || b.bookingId), b));
        dbBookings.forEach(b => bookingMap.set(String(b.id || b.bookingId), b));
        localBookings.forEach(b => bookingMap.set(String(b.id || b.bookingId), b));

        const allBookings = Array.from(bookingMap.values());

        if (!allBookings.length) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:var(--text-muted);">No bookings recorded in database.</td></tr>`;
            return;
        }

        tbody.innerHTML = allBookings.map(b => {
            const status = b.bookingStatus || b.status || "CONFIRMED";
            const isCancelled = status === "CANCELLED";
            const badgeClass = isCancelled ? "badge-cancelled" : "badge-booked";

            return `
                <tr>
                    <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${b.bookingId || b.id}</code></td>
                    <td style="font-weight:700;">${b.eventTitle || b.eventName || 'EVORIA Ticket'}</td>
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
