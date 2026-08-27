const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("evoria_user");
    const user = userRaw ? JSON.parse(userRaw) : null;
    const container = document.getElementById("bookingsContainer");

    const userEmail = (user?.email || localStorage.getItem("email") || "").toLowerCase().trim();
    const userId = user?.id || user?.userId;

    const fetchBookings = async () => {
        if (!container) return;

        let backendBookings = [];

        // 1. Try fetching backend bookings by User ID
        if (userId) {
            try {
                const response = await fetch(`${API_BASE_URL}/bookings/user/${userId}`, {
                    headers: {
                        ...(token ? { "Authorization": `Bearer ${token}` } : {})
                    }
                });

                if (response.ok) {
                    backendBookings = await response.json();
                }
            } catch (err) {
                console.warn("Backend bookings fetch offline:", err);
            }
        }

        // Fallback: try fetching all backend bookings and filtering by user
        if (!backendBookings.length) {
            try {
                const resAll = await fetch(`${API_BASE_URL}/bookings`, {
                    headers: {
                        ...(token ? { "Authorization": `Bearer ${token}` } : {})
                    }
                });
                if (resAll.ok) {
                    const allB = await resAll.json();
                    backendBookings = allB.filter(b => {
                        if (userId && (b.userId || b.user_id)) {
                            return String(b.userId || b.user_id) === String(userId);
                        }
                        if (userEmail && b.userEmail) {
                            return b.userEmail.toLowerCase() === userEmail;
                        }
                        return false;
                    });
                }
            } catch (e) {}
        }

        // 2. Read local storage bookings (retrieving all old & new bookings)
        const rawLocal = localStorage.getItem("evoria_bookings");
        let localBookings = [];
        if (rawLocal) {
            try {
                const all = JSON.parse(rawLocal);
                localBookings = all.filter(b => {
                    const bUserId = b.userId || b.user_id;
                    const bUserEmail = (b.userEmail || "").toLowerCase().trim();

                    // If booking has matching userId or email, include it
                    if (userId && bUserId && String(bUserId) === String(userId)) return true;
                    if (userEmail && bUserEmail && bUserEmail === userEmail) return true;

                    // If booking has NO userId and NO userEmail set (legacy/session booking), include it!
                    if (!bUserId && !bUserEmail) return true;

                    return false;
                });
            } catch (e) {}
        }

        // 3. Merge backend + local bookings using Map to avoid duplicate IDs
        const bookingMap = new Map();
        localBookings.forEach(b => bookingMap.set(String(b.bookingId || b.id), b));
        backendBookings.forEach(b => bookingMap.set(String(b.bookingId || b.id), b));

        const bookings = Array.from(bookingMap.values());

        container.innerHTML = "";

        if (!bookings || bookings.length === 0) {
            container.innerHTML = `
                <div style="background: rgba(23, 20, 33, 0.75); border: 1px dashed rgba(255,255,255,0.15); border-radius: 16px; padding: 48px; text-align: center;">
                    <i class="fa-solid fa-ticket-simple" style="font-size: 42px; color: #94A3B8; margin-bottom: 16px;"></i>
                    <h3 style="font-size: 20px; font-weight: 700;">No Bookings Found</h3>
                    <p style="color: #94A3B8; margin-top: 8px; font-size: 14px;">Browse upcoming concerts and conferences to book your first event!</p>
                    <a href="discover-events.html" class="btn-primary" style="margin-top: 20px; display: inline-block; text-decoration: none;"><i class="fa-solid fa-compass"></i> Discover Events Now</a>
                </div>
            `;
            return;
        }

        bookings.forEach((item) => {
            const bId = item.bookingId || item.id || "101";
            const eventName = item.eventName || item.eventTitle || "EVORIA Event Pass";
            const eventDate = item.eventDate || item.date || "Oct 15, 2026";
            const venue = item.venueName || item.venue || "Cyber Arena";
            const tickets = item.ticketCount || item.quantity || 1;
            const amount = item.totalAmount != null ? `₹${item.totalAmount}` : (item.price || "₹89");
            const status = item.bookingStatus || item.status || "CONFIRMED";
            const image = item.imageUrl || item.image || "../assets/music_fest.png";

            const isPaid = localStorage.getItem(`evoria_paid_${bId}`);

            const card = document.createElement("div");
            card.className = "booking-card";
            card.innerHTML = `
                <div style="display:flex; align-items:center; gap:20px;">
                    <img src="${image}" class="booking-thumb" alt="${eventName}" onerror="this.src='../assets/music_fest.png'">
                    <div>
                        <h4 style="font-size:18px; font-weight:700;">${eventName}</h4>
                        <p style="font-size:13px; color:#94A3B8; margin-top:4px;">${eventDate} • ${venue}</p>
                        <div style="display:flex; gap:8px; align-items:center; margin-top:8px;">
                            <span style="font-size:11px; font-weight:700; color:#10B981; background:rgba(16,185,129,0.15); padding:4px 10px; border-radius:20px; border:1px solid rgba(16,185,129,0.3);">${status} • ${tickets} Ticket${tickets > 1 ? 's' : ''}</span>
                            <span style="font-size:13px; font-weight:800; color:#F59E0B;">${amount}</span>
                            ${isPaid ? '<span style="font-size:11px; font-weight:700; color:#10B981; background:rgba(16,185,129,0.2); padding:4px 8px; border-radius:4px;">PAID ✓</span>' : ''}
                        </div>
                    </div>
                </div>
                <div style="display:flex; gap:10px;">
                    <button class="btn-outline" onclick="payOrViewReceipt('${bId}')" style="${isPaid ? 'border-color:#10B981; color:#10B981; background:rgba(16,185,129,0.1);' : ''}">
                        <i class="${isPaid ? 'fa-solid fa-receipt' : 'fa-solid fa-credit-card'}"></i> Mock Payment / Receipt
                    </button>
                    <button class="btn-primary" onclick="cancelBooking('${bId}')" style="background:#F43F5E;"><i class="fa-solid fa-xmark"></i> Cancel</button>
                </div>
            `;
            container.appendChild(card);
        });
    };

    window.payOrViewReceipt = function(bookingId) {
        if (!bookingId) return;
        window.location.href = `mock-payment.html?bookingId=${encodeURIComponent(bookingId)}`;
    };

    window.cancelBooking = async function(bookingId) {
        if (!confirm("Are you sure you want to cancel this booking?")) return;

        try {
            const response = await fetch(`${API_BASE_URL}/bookings/cancel/${bookingId}`, {
                method: "PUT",
                headers: {
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                }
            });

            if (!response.ok) throw new Error("Cancellation failed.");

            alert("Booking cancelled successfully.");
            fetchBookings();
        } catch (e) {
            console.warn("Backend cancellation fallback:", e);
            const raw = localStorage.getItem("evoria_bookings");
            if (raw) {
                try {
                    let list = JSON.parse(raw);
                    list = list.map(b => (String(b.id) === String(bookingId) || String(b.bookingId) === String(bookingId)) ? { ...b, bookingStatus: "CANCELLED" } : b);
                    localStorage.setItem("evoria_bookings", JSON.stringify(list));
                } catch (err) {}
            }
            alert("Booking cancelled.");
            fetchBookings();
        }
    };

    fetchBookings();
});
