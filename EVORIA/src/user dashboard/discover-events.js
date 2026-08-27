const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("evoria_user") || "null");
    const container = document.getElementById("eventsContainer");
    const eventSearch = document.getElementById("eventSearch");
    const toastMsg = document.getElementById("toastMsg");

    let allEvents = [];

    const headers = () => ({
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
    });

    const getStoredWishlist = () => {
        const raw = localStorage.getItem("evoria_wishlist");
        if (raw) {
            try { return JSON.parse(raw); } catch (e) {}
        }
        return [];
    };

    const saveStoredWishlist = (items) => {
        localStorage.setItem("evoria_wishlist", JSON.stringify(items));
    };

    const addNotification = (title, message, type = "wishlist") => {
        const raw = localStorage.getItem("evoria_notifications");
        let list = [];
        if (raw) {
            try { list = JSON.parse(raw); } catch (e) {}
        }
        list.unshift({
            id: "n-" + Date.now(),
            type,
            title,
            message,
            time: "Just now",
            unread: true
        });
        localStorage.setItem("evoria_notifications", JSON.stringify(list));
    };

    async function loadEvents() {
        if (!container) return;

        // Load the deleted events blocklist set by admin
        const deletedRaw = localStorage.getItem("evoria_deleted_events");
        let deletedIds = new Set();
        if (deletedRaw) {
            try { JSON.parse(deletedRaw).forEach(id => deletedIds.add(String(id))); } catch (e) {}
        }

        let categories = [];
        try {
            const cRes = await fetch(`${API_BASE_URL}/categories`);
            if (cRes.ok) categories = await cRes.json();
        } catch (e) {}

        const catMap = new Map();
        categories.forEach(c => catMap.set(String(c.id), c.categoryName));

        let dbEvents = [];
        try {
            const response = await fetch(`${API_BASE_URL}/events`);
            if (response.ok) {
                const events = await response.json();
                if (events && events.length > 0) {
                    // Filter out any events deleted by admin
                    dbEvents = events.filter(e => !deletedIds.has(String(e.id)));
                }
            }
        } catch (err) {
            console.warn("Backend events fetch offline:", err);
        }

        const localRaw = localStorage.getItem("evoria_events");
        let localEvents = [];
        if (localRaw) {
            try {
                localEvents = JSON.parse(localRaw).filter(e => !deletedIds.has(String(e.id)));
            } catch (e) {}
        }

        const baseEvents = [
            { id: 1, title: "Neon Symphony Electronic Night", ticketPrice: 89, eventDate: "2026-10-15", eventTime: "20:00", venueName: "Cyber Arena", categoryName: "Dance", imageUrl: "../assets/music_fest.png", status: "ACTIVE" },
            { id: 2, title: "Global AI & Web3 Innovators Summit", ticketPrice: 149, eventDate: "2026-11-02", eventTime: "09:30", venueName: "Silicon Tech Convention Center", categoryName: "Conference", imageUrl: "../assets/tech_conf.png", status: "ACTIVE" },
            { id: 3, title: "International Culinary & Wine Tasting", ticketPrice: 120, eventDate: "2026-11-20", eventTime: "18:00", venueName: "Grand Palais", categoryName: "Food", imageUrl: "../assets/food_fest.png", status: "ACTIVE" }
        ].filter(e => !deletedIds.has(String(e.id)));

        const combinedMap = new Map();
        baseEvents.forEach(e => combinedMap.set(String(e.id), e));
        dbEvents.forEach(e => combinedMap.set(String(e.id), e));

        // Build a title set from DB events to detect duplicates
        const dbEventTitles = new Set(dbEvents.map(e => (e.title || "").toLowerCase().trim()));

        localEvents.forEach(e => {
            const localTitle = (e.title || "").toLowerCase().trim();
            // If DB already has this event (same title = same event, just different ID), skip it
            if (localTitle && dbEventTitles.has(localTitle)) return;

            const existing = combinedMap.get(String(e.id));
            if (existing) {
                combinedMap.set(String(e.id), {
                    ...existing,
                    ...e,
                    categoryName: e.categoryName || existing.categoryName
                });
            } else {
                combinedMap.set(String(e.id), e);
            }
        });

        allEvents = Array.from(combinedMap.values());

        allEvents.forEach(e => {
            if (e.categoryId && catMap.has(String(e.categoryId)) && !e.categoryName) {
                e.categoryName = catMap.get(String(e.categoryId));
            }
        });

        renderEvents(allEvents);
    }

    function formatTime12Hour(timeStr) {
        if (!timeStr) return "08:00 PM";
        if (/am|pm/i.test(timeStr)) return timeStr;

        const parts = timeStr.split(":");
        if (parts.length < 2) return timeStr;

        let hours = parseInt(parts[0], 10);
        const minutes = parts[1].substring(0, 2);

        if (isNaN(hours)) return timeStr;

        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12;
        hours = hours ? hours : 12;

        const formattedHours = hours < 10 ? "0" + hours : hours;
        return `${formattedHours}:${minutes} ${ampm}`;
    }

    function renderEvents(events) {
        if (!container) return;

        const wishlist = getStoredWishlist();

        if (!events.length) {
            container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-muted);">No live events available.</div>`;
            return;
        }

        container.innerHTML = events.map(e => {
            const id = e.id || e.eventId;
            const title = e.title || "EVORIA Event";
            const price = e.ticketPrice != null ? e.ticketPrice : 89;
            const date = e.eventDate || "Oct 15, 2026";
            const time = e.eventTime ? ` • ${formatTime12Hour(e.eventTime)}` : "";
            const venue = e.venueName || e.venue || "Cyber Arena";
            const category = e.categoryName || e.category || "General";
            const img = e.imageUrl || "../assets/music_fest.png";
            const isSaved = wishlist.some(item => item.title === title || item.id == id);

            return `
                <div class="event-card" data-event-id="${id}">
                    <div class="event-img-wrap">
                        <img src="${img}" class="event-img" alt="${title}" onerror="this.src='../assets/music_fest.png'">
                        <span class="event-badge">${category}</span>
                        <button type="button" class="wishlist-btn ${isSaved ? 'active' : ''}" data-event-id="${id}" title="Add to Wishlist"><i class="fa-solid fa-heart"></i></button>
                    </div>
                    <div class="event-body">
                        <h4 class="event-title">${title}</h4>
                        <div class="event-meta">
                            <div><i class="fa-solid fa-calendar"></i> ${date}${time}</div>
                            <div><i class="fa-solid fa-location-dot"></i> ${venue}</div>
                        </div>
                        <div class="event-footer">
                            <div class="event-price">₹${price}</div>
                            <div class="btn-group">
                                <button type="button" class="btn-primary btn-book" data-event-id="${id}" data-title="${title}" data-price="${price}" data-venue="${venue}" data-date="${date}">Book Now</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        bindEventHandlers();
    }

    function bindEventHandlers() {
        // Book Now Buttons
        document.querySelectorAll(".btn-book").forEach(btn => {
            btn.addEventListener("click", async () => {
                const eventId = Number(btn.dataset.eventId);
                const title = btn.dataset.title || "Event";
                const price = btn.dataset.price || 89;
                const venue = btn.dataset.venue || "Cyber Arena";
                const date = btn.dataset.date || "Oct 15, 2026";

                let bookingId = null;

                if (token && user) {
                    try {
                        const response = await fetch(`${API_BASE_URL}/bookings`, {
                            method: "POST",
                            headers: headers(),
                            body: JSON.stringify({ eventId: eventId, ticketCount: 1 })
                        });
                        if (response.ok) {
                            const booking = await response.json();
                            bookingId = booking.bookingId || booking.id;
                        }
                    } catch (e) {
                        console.warn("Backend booking creation error:", e);
                    }
                }

                if (!bookingId) bookingId = String(Date.now()).slice(-6);

                // Save booking locally so My Bookings instantly displays it
                // Find the event to get its organizerEmail for cross-dashboard matching
                const bookedEvent = allEvents.find(ev => String(ev.id) === String(eventId));

                const localBooking = {
                    id: bookingId,
                    bookingId: bookingId,
                    eventId: eventId,
                    eventTitle: title,
                    eventName: title,
                    totalAmount: Number(price),
                    venueName: venue,
                    venue: venue,
                    eventDate: date,
                    ticketCount: 1,
                    bookingStatus: "CONFIRMED",
                    userId: user?.id || user?.userId || null,
                    userEmail: user?.email || localStorage.getItem("email") || null,
                    userName: user?.fullName || user?.name || "Verified Guest",
                    organizerEmail: bookedEvent?.organizerEmail || "organizer@evoria.com"
                };

                const rawBookings = localStorage.getItem("evoria_bookings");
                let bList = [];
                if (rawBookings) {
                    try { bList = JSON.parse(rawBookings); } catch (e) {}
                }
                if (!bList.some(existing => String(existing.id || existing.bookingId) === String(bookingId))) {
                    bList.unshift(localBooking);
                }
                localStorage.setItem("evoria_bookings", JSON.stringify(bList));

                addNotification("Booking Confirmed", `Ticket for "${title}" has been booked.`, "booking");
                showToast(`Booked ticket for "${title}"! Redirecting to Mock Payment...`, "🎟️");

                setTimeout(() => {
                    const targetUrl = `mock-payment.html?bookingId=${encodeURIComponent(bookingId)}&eventTitle=${encodeURIComponent(title)}&ticketPrice=${encodeURIComponent(price)}&venue=${encodeURIComponent(venue)}&date=${encodeURIComponent(date)}`;
                    window.location.href = targetUrl;
                }, 600);
            });
        });

        // Wishlist Buttons
        document.querySelectorAll(".wishlist-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                e.preventDefault();
                e.stopPropagation();

                const card = btn.closest(".event-card");
                const title = card ? card.querySelector(".event-title").textContent.trim() : "Event";
                const eventId = Number(btn.dataset.eventId);

                let list = getStoredWishlist();
                const existingIdx = list.findIndex(item => item.title === title || item.id == eventId);

                if (existingIdx >= 0) {
                    list.splice(existingIdx, 1);
                    btn.classList.remove("active");
                    showToast(`Removed "${title}" from Wishlist Board`, "💔");
                } else {
                    list.push({ id: eventId, title });
                    btn.classList.add("active");
                    addNotification("Saved to Wishlist", `"${title}" was added to your Wishlist Board.`, "wishlist");
                    showToast(`Added "${title}" to Wishlist Board!`, "🎉");
                }

                saveStoredWishlist(list);

                if (token) {
                    try {
                        await fetch(existingIdx >= 0 ? `${API_BASE_URL}/wishlist/event/${eventId}` : `${API_BASE_URL}/wishlist`, {
                            method: existingIdx >= 0 ? "DELETE" : "POST",
                            headers: headers(),
                            body: existingIdx >= 0 ? undefined : JSON.stringify({ eventId })
                        });
                    } catch (err) {}
                }
            });
        });
    }

    // Search Listener
    if (eventSearch) {
        eventSearch.addEventListener("input", () => {
            const q = eventSearch.value.toLowerCase().trim();
            const filtered = allEvents.filter(e => 
                (e.title || "").toLowerCase().includes(q) || 
                (e.venueName || e.venue || "").toLowerCase().includes(q) ||
                (e.categoryName || e.category || "").toLowerCase().includes(q)
            );
            renderEvents(filtered);
        });
    }

    function showToast(message, icon = "🎉") {
        if (toastMsg) {
            toastMsg.innerHTML = `<span>${icon}</span> ${message}`;
            toastMsg.classList.add("show");
            setTimeout(() => toastMsg.classList.remove("show"), 3000);
        }
    }

    loadEvents();
});
