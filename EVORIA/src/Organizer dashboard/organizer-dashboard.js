const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const userRaw = localStorage.getItem("evoria_user");
    const user = userRaw ? JSON.parse(userRaw) : null;

    const welcomeTitle = document.getElementById("welcomeTitle");
    if (user?.fullName && welcomeTitle) {
        welcomeTitle.textContent = `Welcome back, ${user.fullName}! 👋`;
    }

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

    function isMyEvent(e) {
        if (!user || !user.email) return true;
        const myEmail = user.email.toLowerCase();
        if (e.organizerEmail && e.organizerEmail.toLowerCase() === myEmail) return true;
        if (e.organizerId && user.id && String(e.organizerId) === String(user.id)) return true;
        if (e.organizerName && user.fullName && e.organizerName.toLowerCase() === user.fullName.toLowerCase()) return true;
        return false;
    }

    async function loadDashboardMetrics() {
        try {
            // 1. Load Events (DB + localStorage merged)
            let dbEvents = [];
            try {
                const eventsRes = await fetch(`${API_BASE_URL}/events`, { headers: headers() });
                if (eventsRes.ok) dbEvents = await eventsRes.json();
            } catch (e) {}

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
            const myEmail = (user?.email || "").toLowerCase().trim();

            // 2. Load Bookings (DB + localStorage merged)
            let dbBookings = [];
            try {
                const bookingsRes = await fetch(`${API_BASE_URL}/bookings`, { headers: headers() });
                if (bookingsRes.ok) dbBookings = await bookingsRes.json();
            } catch (e) {}

            const localBookingsRaw = localStorage.getItem("evoria_bookings");
            let localBookings = [];
            if (localBookingsRaw) {
                try { localBookings = JSON.parse(localBookingsRaw); } catch (e) {}
            }

            const bookingsMap = new Map();
            localBookings.forEach(b => bookingsMap.set(String(b.bookingId || b.id), b));
            dbBookings.forEach(b => bookingsMap.set(String(b.bookingId || b.id), b));
            const allBookings = Array.from(bookingsMap.values());

            // Filter: only bookings for THIS organizer's events (or unassigned events)
            const myBookings = allBookings.filter(b => {
                const title = (b.eventTitle || b.eventName || "").toLowerCase().trim();
                const eid = String(b.eventId || "");
                const bookingOrgEmail = (b.organizerEmail || "").toLowerCase().trim();

                if (myEventTitles.has(title)) return true;
                if (eid && myEventIds.has(eid)) return true;
                if (myEmail && bookingOrgEmail && bookingOrgEmail === myEmail) return true;
                if (!bookingOrgEmail && (!b.eventId || myEventIds.has(eid))) return true;

                return false;
            });

            // 3. Compute metrics
            const totalEvents = myEvents.length;
            const totalBookings = myBookings.length;
            let totalRevenue = 0;
            myBookings.forEach(b => { totalRevenue += Number(b.totalAmount || 89); });
            const activeEvents = myEvents.filter(e => (e.status || "UPCOMING") === "ACTIVE" || (e.status || "UPCOMING") === "ONGOING").length;
            const upcomingEvents = myEvents.filter(e => (e.status || "UPCOMING") === "UPCOMING" || !e.status).length;

            // Render metrics
            const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            setEl("metricTotalEvents", totalEvents);
            setEl("metricTotalBookings", totalBookings);
            setEl("metricTotalRevenue", `₹${totalRevenue.toLocaleString("en-IN")}`);
            setEl("metricActiveEvents", activeEvents);
            setEl("metricUpcomingEvents", upcomingEvents);

            // 4. Render Events Preview Table
            const eventsTable = document.getElementById("upcomingEventsTable");
            if (eventsTable) {
                if (!myEvents.length) {
                    eventsTable.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:32px;">No events found for your organizer account. Create your first event!</td></tr>`;
                } else {
                    eventsTable.innerHTML = myEvents.slice(0, 5).map(e => `
                        <tr>
                            <td style="font-weight:700;">${e.title}</td>
                            <td>${e.eventDate || "Oct 15, 2026"} • ${formatTime12Hour(e.eventTime)}</td>
                            <td>${e.venueName || e.venue || "Cyber Arena"}</td>
                            <td>${e.availableSeats != null ? e.availableSeats : 450} / ${e.totalSeats != null ? e.totalSeats : 500}</td>
                            <td style="font-weight:800; color:var(--amber);">₹${e.ticketPrice || 89}</td>
                            <td><span class="badge ${e.status === 'ACTIVE' || e.status === 'ONGOING' ? 'badge-active' : 'badge-upcoming'}">${e.status || 'UPCOMING'}</span></td>
                        </tr>
                    `).join("");
                }
            }

            // 5. Render Recent Bookings Preview Table
            const bookingsTable = document.getElementById("recentBookingsTable");
            if (bookingsTable) {
                if (!myBookings.length) {
                    bookingsTable.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:32px;">No bookings recorded for your events yet.</td></tr>`;
                } else {
                    bookingsTable.innerHTML = myBookings.slice(0, 5).map(b => `
                        <tr>
                            <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${b.bookingId || b.id}</code></td>
                            <td style="font-weight:700;">${b.eventTitle || b.eventName || 'EVORIA Ticket'}</td>
                            <td>${b.userName || b.userEmail || 'Customer'}</td>
                            <td>${b.ticketCount || 1} Ticket(s)</td>
                            <td style="font-weight:800; color:var(--amber);">₹${b.totalAmount || 89}</td>
                            <td><span class="badge badge-active">${b.bookingStatus || b.status || 'BOOKED'}</span></td>
                        </tr>
                    `).join("");
                }
            }

        } catch (err) {
            console.warn("Organizer dashboard load error:", err);
        }
    }

    loadDashboardMetrics();
});
