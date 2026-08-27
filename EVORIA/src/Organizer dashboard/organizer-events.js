const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("eventsGrid");
    const searchInput = document.getElementById("searchInput");
    const filterBtns = document.querySelectorAll(".filter-btn");

    const modal = document.getElementById("eventModal");
    const modalTitle = document.getElementById("modalTitle");
    const openCreateBtn = document.getElementById("openCreateModalBtn");
    const sidebarCreateBtn = document.getElementById("sidebarCreateBtn");
    const closeBtn = document.getElementById("closeEventModalBtn");
    const form = document.getElementById("eventForm");

    const categorySelect = document.getElementById("eventCategorySelect");
    const customCategoryGroup = document.getElementById("customCategoryGroup");
    const customCategoryName = document.getElementById("customCategoryName");

    let allEvents = [];
    let allCategories = [];
    let currentFilterStatus = "ALL";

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

    // 12-Hour AM/PM Helper Functions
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

    function parse12HourTo24Hour(timeVal, ampm) {
        let [hStr, mStr] = (timeVal || "08:00").split(":");
        let hours = parseInt(hStr, 10) || 8;
        let minutes = parseInt(mStr || "00", 10) || 0;

        if (ampm === "PM" && hours < 12) hours += 12;
        if (ampm === "AM" && hours === 12) hours = 0;

        const hh = hours < 10 ? "0" + hours : hours;
        const mm = minutes < 10 ? "0" + minutes : minutes;
        return `${hh}:${mm}:00`;
    }

    if (new URLSearchParams(window.location.search).get("action") === "create") {
        openModalForCreate();
    }

    async function loadCategories() {
        if (!categorySelect) return;
        try {
            const response = await fetch(`${API_BASE_URL}/categories`);
            if (response.ok) {
                allCategories = await response.json();
                populateCategoryDropdown();
            }
        } catch (e) {
            console.warn("Categories fetch error:", e);
        }
    }

    function populateCategoryDropdown() {
        if (!categorySelect) return;
        let options = allCategories.map(c => 
            `<option value="${c.id}">${c.categoryName}</option>`
        ).join("");
        options += `<option value="new">+ Add New Category...</option>`;
        categorySelect.innerHTML = options;
    }

    if (categorySelect && customCategoryGroup) {
        categorySelect.addEventListener("change", () => {
            if (categorySelect.value === "new") {
                customCategoryGroup.style.display = "flex";
                if (customCategoryName) customCategoryName.required = true;
            } else {
                customCategoryGroup.style.display = "none";
                if (customCategoryName) customCategoryName.required = false;
            }
        });
    }

    const currentUser = JSON.parse(localStorage.getItem("evoria_user") || "{}");

    function isMyEvent(e) {
        if (!currentUser || !currentUser.email) return true;
        const myEmail = currentUser.email.toLowerCase();

        if (e.organizerEmail && e.organizerEmail.toLowerCase() === myEmail) return true;
        if (e.organizerId && currentUser.id && String(e.organizerId) === String(currentUser.id)) return true;
        if (e.organizerName && currentUser.fullName && e.organizerName.toLowerCase() === currentUser.fullName.toLowerCase()) return true;

        return false;
    }

    async function loadEvents() {
        if (!grid) return;
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-muted);">Loading events from database...</div>`;

        // Load local events (may include events not yet synced to DB)
        const localRaw = localStorage.getItem("evoria_events");
        let localEvents = [];
        if (localRaw) {
            try { localEvents = JSON.parse(localRaw); } catch (e) {}
        }
        const localOverrides = {};
        localEvents.forEach(item => { localOverrides[String(item.id)] = item; });

        let dbEvents = [];
        try {
            const response = await fetch(`${API_BASE_URL}/events`, { headers: headers() });
            if (response.ok) {
                dbEvents = await response.json();
            }
        } catch (err) {
            console.warn("Backend events fetch offline, using local storage:", err);
        }

        // Merge: start with DB events (apply local overrides), then add local-only events
        const combinedMap = new Map();
        dbEvents.forEach(e => {
            const override = localOverrides[String(e.id)];
            combinedMap.set(String(e.id), override ? {
                ...e,
                status: override.status || e.status,
                categoryName: override.categoryName || e.categoryName,
                categoryId: override.categoryId || e.categoryId,
                organizerEmail: override.organizerEmail || e.organizerEmail,
                organizerName: override.organizerName || e.organizerName,
                organizerId: override.organizerId || e.organizerId
            } : e);
        });
        // Add local-only events that aren't in DB yet
        localEvents.forEach(e => {
            if (!combinedMap.has(String(e.id))) {
                combinedMap.set(String(e.id), e);
            }
        });

        allEvents = Array.from(combinedMap.values());

        // Resolve category names from loaded categories
        allEvents.forEach(e => {
            if (!e.categoryName && e.categoryId) {
                const match = allCategories.find(c => String(c.id) === String(e.categoryId));
                if (match) e.categoryName = match.categoryName;
            }
        });

        if (!allEvents.length && !localEvents.length) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--rose);">Unable to load events. Create your first event!</div>`;
            return;
        }

        renderFilteredEvents();
    }

    function renderFilteredEvents() {
        const query = (searchInput?.value || "").toLowerCase().trim();

        let filtered = allEvents.filter(e => {
            const matchesOrganizer = isMyEvent(e);
            const matchesSearch = (e.title || "").toLowerCase().includes(query) || (e.venueName || e.venue || "").toLowerCase().includes(query);
            const matchesStatus = currentFilterStatus === "ALL" || (e.status || "UPCOMING") === currentFilterStatus;
            return matchesOrganizer && matchesSearch && matchesStatus;
        });

        if (!filtered.length) {
            grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:48px; color:var(--text-muted); background:var(--bg-card); border:1px dashed var(--border-card); border-radius:16px;">No events match your criteria.</div>`;
            return;
        }

        grid.innerHTML = filtered.map(e => {
            const status = e.status || "UPCOMING";
            const badgeClass = status === "ACTIVE" ? "badge-active" : (status === "COMPLETED" ? "badge-completed" : "badge-upcoming");
            const img = e.imageUrl || "../assets/music_fest.png";
            const category = e.categoryName || e.category || "General";
            const formattedTime = formatTime12Hour(e.eventTime);

            return `
                <div class="event-card">
                    <img src="${img}" class="event-thumb" alt="${e.title}" onerror="this.src='../assets/music_fest.png'">
                    <div class="event-body">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <span class="badge ${badgeClass}">${status}</span>
                            <span style="font-size:11px; font-weight:700; color:var(--primary-light); background:rgba(139,92,246,0.15); padding:3px 8px; border-radius:12px;">${category}</span>
                        </div>
                        <h4 class="event-title">${e.title}</h4>
                        <div class="event-meta">
                            <div><i class="fa-solid fa-calendar" style="color:var(--primary-light);"></i> ${e.eventDate || "Oct 15, 2026"} • ${formattedTime}</div>
                            <div><i class="fa-solid fa-location-dot" style="color:var(--amber);"></i> ${e.venueName || e.venue || "Cyber Arena"}</div>
                        </div>
                        <div class="event-footer">
                            <span class="event-price">₹${e.ticketPrice || 89}</span>
                            <div class="action-btns">
                                <button class="btn-icon" onclick="editEvent('${e.id}')" title="Edit Event"><i class="fa-solid fa-pen-to-square"></i></button>
                                <button class="btn-icon delete" onclick="deleteEvent('${e.id}')" title="Delete Event"><i class="fa-solid fa-trash"></i></button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function openModalForCreate() {
        if (!modal) return;
        form.reset();
        document.getElementById("eventId").value = "";
        document.getElementById("eventTimeVal").value = "08:00";
        document.getElementById("eventTimeAmpm").value = "PM";
        if (customCategoryGroup) customCategoryGroup.style.display = "none";
        modalTitle.textContent = "Create New Event";
        modal.classList.add("active");
    }

    window.editEvent = function(id) {
        const item = allEvents.find(e => String(e.id) === String(id));
        if (!item || !modal) return;

        document.getElementById("eventId").value = item.id;
        document.getElementById("eventTitle").value = item.title || "";
        document.getElementById("eventDescription").value = item.description || "";
        document.getElementById("eventDate").value = item.eventDate || "2026-10-15";
        
        // Parse time for modal
        const rawTime = item.eventTime || "20:00";
        const formatted12 = formatTime12Hour(rawTime);
        const [timeVal, ampm] = formatted12.split(" ");
        document.getElementById("eventTimeVal").value = timeVal || "08:00";
        document.getElementById("eventTimeAmpm").value = ampm || "PM";

        document.getElementById("ticketPrice").value = item.ticketPrice || 89;
        document.getElementById("totalSeats").value = item.totalSeats || 500;
        document.getElementById("venueName").value = item.venueName || item.venue || "Cyber Arena";
        document.getElementById("eventStatus").value = item.status || "UPCOMING";

        if (categorySelect) {
            const catId = item.categoryId || item.category;
            if (catId && categorySelect.querySelector(`option[value="${catId}"]`)) {
                categorySelect.value = catId;
            } else if (item.categoryName) {
                const opt = Array.from(categorySelect.options).find(o => o.text.toLowerCase() === item.categoryName.toLowerCase());
                if (opt) categorySelect.value = opt.value;
            }
        }

        modalTitle.textContent = "Edit Event Details";
        modal.classList.add("active");
    };

    window.deleteEvent = async function(id) {
        if (!confirm("Are you sure you want to delete this event from the database?")) return;

        try {
            const response = await fetch(`${API_BASE_URL}/events/${id}`, {
                method: "DELETE",
                headers: headers()
            });

            if (response.ok) {
                alert("Event deleted from database successfully!");
            }
        } catch (err) {
            console.warn("Backend event delete error:", err);
        }

        allEvents = allEvents.filter(e => String(e.id) !== String(id));
        localStorage.setItem("evoria_events", JSON.stringify(allEvents));
        alert("Event deleted successfully!");
        renderFilteredEvents();
    };

    if (openCreateBtn) openCreateBtn.addEventListener("click", openModalForCreate);
    if (sidebarCreateBtn) sidebarCreateBtn.addEventListener("click", (e) => { e.preventDefault(); openModalForCreate(); });
    if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.remove("active"));

    // Form Submit for Create / Edit Event
    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const id = document.getElementById("eventId").value;
            const title = document.getElementById("eventTitle").value.trim();
            const description = document.getElementById("eventDescription").value.trim();
            const date = document.getElementById("eventDate").value;
            
            const timeVal = document.getElementById("eventTimeVal").value.trim();
            const timeAmpm = document.getElementById("eventTimeAmpm").value;
            const time24 = parse12HourTo24Hour(timeVal, timeAmpm);

            const price = Number(document.getElementById("ticketPrice").value);
            const seats = Number(document.getElementById("totalSeats").value);
            const venue = document.getElementById("venueName").value.trim();
            const status = document.getElementById("eventStatus").value;
            const image = "../assets/music_fest.png";

            let categoryId = Number(categorySelect?.value || 1);

            if (categorySelect?.value === "new") {
                const newCatName = customCategoryName?.value.trim();
                if (newCatName) {
                    try {
                        const catRes = await fetch(`${API_BASE_URL}/categories`, {
                            method: "POST",
                            headers: headers(),
                            body: JSON.stringify({ categoryName: newCatName })
                        });
                        if (catRes.ok) {
                            const newCat = await catRes.json();
                            categoryId = newCat.id || newCat.categoryId || 1;
                            await loadCategories();
                        }
                    } catch (err) {
                        console.warn("Category creation fallback:", err);
                    }
                }
            }

            // Automatically ensure venue exists in MySQL database and local storage
            let venueId = 1;
            try {
                const vRes = await fetch(`${API_BASE_URL}/venues`, {
                    method: "POST",
                    headers: headers(),
                    body: JSON.stringify({
                        venueName: venue,
                        address: "EVORIA Event Location",
                        city: "Hyderabad",
                        state: "TS",
                        capacity: Number(seats) || 500,
                        contactPhone: "9876543210"
                    })
                });
                if (vRes.ok) {
                    const vObj = await vRes.json();
                    if (vObj && (vObj.id || vObj.venueId)) {
                        venueId = vObj.id || vObj.venueId;
                    }
                }
            } catch (err) {}

            const rawVenues = localStorage.getItem("evoria_venues");
            let vList = [];
            if (rawVenues) {
                try { vList = JSON.parse(rawVenues); } catch (e) {}
            }
            const existingVenueIdx = vList.findIndex(v => (v.venueName || v.name || "").toLowerCase() === venue.toLowerCase());
            if (existingVenueIdx !== -1) {
                vList[existingVenueIdx] = { ...vList[existingVenueIdx], venueName: venue, capacity: Number(seats) || 500 };
            } else {
                vList.push({ id: venueId || Date.now(), venueName: venue, address: "EVORIA Event Location", city: "Hyderabad", state: "TS", capacity: Number(seats) || 500, contactPhone: "9876543210" });
            }
            localStorage.setItem("evoria_venues", JSON.stringify(vList));

            const catText = (categorySelect?.value === "new" ? customCategoryName?.value.trim() : categorySelect?.options[categorySelect.selectedIndex]?.text) || "General";

            const payload = {
                title,
                description,
                eventDate: date,
                eventTime: time24,
                ticketPrice: price,
                totalSeats: seats,
                imageUrl: image,
                status,
                venueId: venueId,
                venueName: venue,
                categoryId: categoryId,
                categoryName: catText,
                organizerEmail: currentUser?.email || "organizer@evoria.com",
                organizerName: currentUser?.fullName || currentUser?.name || "EVORIA Organizer",
                organizerId: currentUser?.id || 2
            };

            try {
                const method = id ? "PUT" : "POST";
                const url = id ? `${API_BASE_URL}/events/${id}` : `${API_BASE_URL}/events`;

                const response = await fetch(url, {
                    method: method,
                    headers: headers(),
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert(id ? "Event updated in database successfully!" : "New event created & saved to database!");
                }
            } catch (err) {
                console.warn("Backend event save fallback:", err);
            }

            if (id) {
                const idx = allEvents.findIndex(e => String(e.id) === String(id));
                if (idx !== -1) {
                    allEvents[idx] = {
                        ...allEvents[idx],
                        title,
                        description,
                        eventDate: date,
                        eventTime: time24,
                        ticketPrice: price,
                        totalSeats: seats,
                        availableSeats: seats,
                        imageUrl: image,
                        status,
                        venueName: venue,
                        categoryId,
                        categoryName: catText,
                        organizerEmail: currentUser?.email || "organizer@evoria.com",
                        organizerName: currentUser?.fullName || currentUser?.name || "EVORIA Organizer",
                        organizerId: currentUser?.id || 2
                    };
                }
            } else {
                const newEv = {
                    id: Date.now(),
                    title,
                    description,
                    eventDate: date,
                    eventTime: time24,
                    ticketPrice: price,
                    totalSeats: seats,
                    availableSeats: seats,
                    imageUrl: image,
                    status,
                    venueName: venue,
                    categoryId,
                    categoryName: catText,
                    organizerEmail: currentUser?.email || "organizer@evoria.com",
                    organizerName: currentUser?.fullName || currentUser?.name || "EVORIA Organizer",
                    organizerId: currentUser?.id || 2
                };
                allEvents.unshift(newEv);
            }

            localStorage.setItem("evoria_events", JSON.stringify(allEvents));
            alert(id ? "Event updated successfully!" : "New event created & saved successfully!");

            modal.classList.remove("active");
            form.reset();
            renderFilteredEvents();
        });
    }

    if (searchInput) searchInput.addEventListener("input", renderFilteredEvents);

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentFilterStatus = btn.dataset.status;
            renderFilteredEvents();
        });
    });

    loadCategories();
    loadEvents();
});
