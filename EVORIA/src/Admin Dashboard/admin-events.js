const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const getValidToken = () => {
        const t = localStorage.getItem("token");
        return (t && t !== "null" && t !== "undefined" && t.length > 10) ? t : null;
    };

    const tbody = document.getElementById("eventsTableBody");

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

    async function loadEvents() {
        if (!tbody) return;

        try {
            const response = await fetch(`${API_BASE_URL}/events`, { headers: headers() });
            if (response.ok) {
                const events = await response.json();
                if (!events.length) {
                    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:32px; color:var(--text-muted);">No events found in database.</td></tr>`;
                    return;
                }

                tbody.innerHTML = events.map(e => {
                    const status = e.status || "UPCOMING";
                    const badgeClass = status === "ACTIVE" ? "badge-active" : (status === "COMPLETED" ? "badge-completed" : "badge-upcoming");
                    const formattedTime = formatTime12Hour(e.eventTime);

                    return `
                        <tr>
                            <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${e.id}</code></td>
                            <td style="font-weight:700;">${e.title}</td>
                            <td>${e.eventDate || "Oct 15, 2026"} • ${formattedTime}</td>
                            <td>${e.venueName || e.venue || "Cyber Arena"}</td>
                            <td>${e.categoryName || e.category || "General"}</td>
                            <td style="font-weight:800; color:var(--amber);">₹${e.ticketPrice || 89}</td>
                            <td>${e.availableSeats != null ? e.availableSeats : 450} / ${e.totalSeats != null ? e.totalSeats : 500}</td>
                            <td><span class="${badgeClass}">${status}</span></td>
                            <td>
                                <button class="btn-sm-danger" onclick="deleteEvent(${e.id})"><i class="fa-solid fa-trash"></i> Delete Event</button>
                            </td>
                        </tr>
                    `;
                }).join("");
            } else {
                throw new Error("Failed to load events.");
            }
        } catch (err) {
            console.warn("Events load error:", err);
            tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:32px; color:var(--rose);">Unable to fetch events from backend server.</td></tr>`;
        }
    }

    window.deleteEvent = async function(id) {
        if (!confirm("Are you sure you want to delete this event from the database?")) return;

        // Always remove from localStorage first (blocklist + evoria_events)
        const deletedRaw = localStorage.getItem("evoria_deleted_events");
        let deletedIds = [];
        if (deletedRaw) {
            try { deletedIds = JSON.parse(deletedRaw); } catch (e) {}
        }
        if (!deletedIds.includes(String(id))) {
            deletedIds.push(String(id));
        }
        localStorage.setItem("evoria_deleted_events", JSON.stringify(deletedIds));

        const localRaw = localStorage.getItem("evoria_events");
        if (localRaw) {
            try {
                const localEvents = JSON.parse(localRaw).filter(e => String(e.id) !== String(id));
                localStorage.setItem("evoria_events", JSON.stringify(localEvents));
            } catch (e) {}
        }

        // Then try to delete from backend DB
        try {
            const response = await fetch(`${API_BASE_URL}/events/${id}`, {
                method: "DELETE",
                headers: headers()
            });

            if (response.ok) {
                alert("Event deleted from database and user dashboard successfully!");
            } else {
                alert("Event removed from user dashboard (backend deletion may require re-login).");
            }
        } catch (err) {
            alert("Event removed from user dashboard (backend offline).");
        }

        loadEvents();
    };

    loadEvents();
});
