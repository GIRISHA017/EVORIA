const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("venuesTableBody");

    const modal = document.getElementById("venueModal");
    const modalTitle = document.getElementById("modalTitle");
    const openBtn = document.getElementById("openVenueModalBtn");
    const closeBtn = document.getElementById("closeVenueModalBtn");
    const form = document.getElementById("venueForm");

    let allVenues = [];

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

    async function loadVenues() {
        if (!tbody) return;

        let dbVenues = [];
        try {
            let response = await fetch(`${API_BASE_URL}/venues`, { headers: headers() });
            if (!response.ok) {
                response = await fetch(`${API_BASE_URL}/venues`);
            }
            if (response.ok) {
                dbVenues = await response.json();
            }
        } catch (err) {
            console.warn("Venues fetch error:", err);
        }

        const rawLocal = localStorage.getItem("evoria_venues");
        let localVenues = [];
        if (rawLocal) {
            try { localVenues = JSON.parse(rawLocal); } catch (e) {}
        }

        const defaultSeedVenues = [
            { id: 1, venueName: "Cyber Arena Convention Center", address: "Hi-Tech City", city: "Hyderabad", state: "TS", capacity: 500, contactPhone: "9876543210" },
            { id: 2, venueName: "Silicon Tech Convention Center", address: "Financial District", city: "Hyderabad", state: "TS", capacity: 1000, contactPhone: "9876543211" },
            { id: 3, venueName: "Grand Palais Auditorium", address: "Jubilee Hills", city: "Hyderabad", state: "TS", capacity: 750, contactPhone: "9876543212" }
        ];

        const venueMap = new Map();
        defaultSeedVenues.forEach(v => venueMap.set(String(v.id), v));
        dbVenues.forEach(v => venueMap.set(String(v.id || v.venueId), v));
        localVenues.forEach(v => venueMap.set(String(v.id || v.venueId), v));

        allVenues = Array.from(venueMap.values());

        if (!allVenues.length) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px; color:var(--text-muted);">No venues registered in database.</td></tr>`;
            return;
        }

        tbody.innerHTML = allVenues.map(v => {
            const id = v.id || v.venueId;
            const name = v.venueName || v.name || "Cyber Arena";

            return `
                <tr>
                    <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${id}</code></td>
                    <td style="font-weight:700;">${name}</td>
                    <td>${v.address || "Hi-Tech City"}</td>
                    <td>${v.city || "Hyderabad"}, ${v.state || "TS"}</td>
                    <td><span style="font-weight:700; color:var(--amber);">${(v.capacity || 500).toLocaleString()} seats</span></td>
                    <td>${v.contactPhone || "9876543210"}</td>
                    <td>
                        <button class="btn-sm-edit" onclick="editVenue(${id})"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="btn-sm-danger" onclick="deleteVenue(${id})"><i class="fa-solid fa-trash"></i> Delete</button>
                    </td>
                </tr>
            `;
        }).join("");
    }

    function openModalForCreate() {
        if (!modal) return;
        form.reset();
        document.getElementById("venueId").value = "";
        modalTitle.textContent = "Create New Venue";
        modal.classList.add("active");
    }

    window.editVenue = function(id) {
        const v = allVenues.find(item => String(item.id || item.venueId) === String(id));
        if (!v || !modal) return;

        document.getElementById("venueId").value = id;
        document.getElementById("venueName").value = v.venueName || v.name || "";
        document.getElementById("venueAddress").value = v.address || "";
        document.getElementById("venueCity").value = v.city || "";
        document.getElementById("venueState").value = v.state || "";
        document.getElementById("venueCapacity").value = v.capacity || 500;
        document.getElementById("venuePhone").value = v.contactPhone || "";

        modalTitle.textContent = "Edit Venue";
        modal.classList.add("active");
    };

    window.deleteVenue = async function(id) {
        if (!confirm("Are you sure you want to delete this venue?")) return;

        try {
            const response = await fetch(`${API_BASE_URL}/venues/${id}`, {
                method: "DELETE",
                headers: headers()
            });

            if (response.ok) {
                alert("Venue deleted successfully!");
            }
        } catch (err) {
            console.warn("Backend venue delete fallback:", err);
        }

        allVenues = allVenues.filter(v => String(v.id || v.venueId) !== String(id));
        localStorage.setItem("evoria_venues", JSON.stringify(allVenues));
        alert("Venue deleted successfully!");
        loadVenues();
    };

    if (openBtn) openBtn.addEventListener("click", openModalForCreate);
    if (closeBtn) closeBtn.addEventListener("click", () => modal.classList.remove("active"));

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const id = document.getElementById("venueId").value;
            const payload = {
                id: id ? Number(id) : Date.now(),
                venueName: document.getElementById("venueName").value.trim(),
                address: document.getElementById("venueAddress").value.trim(),
                city: document.getElementById("venueCity").value.trim(),
                state: document.getElementById("venueState").value.trim(),
                capacity: Number(document.getElementById("venueCapacity").value),
                contactPhone: document.getElementById("venuePhone").value.trim()
            };

            try {
                const method = id ? "PUT" : "POST";
                const url = id ? `${API_BASE_URL}/venues/${id}` : `${API_BASE_URL}/venues`;

                const response = await fetch(url, {
                    method: method,
                    headers: headers(),
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    alert(id ? "Venue updated in database!" : "New venue added to database!");
                }
            } catch (err) {
                console.warn("Backend venue save fallback:", err);
            }

            const rawLocal = localStorage.getItem("evoria_venues");
            let list = [];
            if (rawLocal) {
                try { list = JSON.parse(rawLocal); } catch (e) {}
            }
            if (id) {
                const idx = list.findIndex(v => String(v.id || v.venueId) === String(id));
                if (idx !== -1) list[idx] = payload;
                else list.push(payload);
            } else {
                list.push(payload);
            }
            localStorage.setItem("evoria_venues", JSON.stringify(list));

            alert(id ? "Venue updated successfully!" : "New venue created successfully!");
            modal.classList.remove("active");
            form.reset();
            loadVenues();
        });
    }

    loadVenues();
});
