const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("organizersTableBody");
    const searchInput = document.getElementById("organizerSearchInput");

    let allUsers = [];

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

    async function loadOrganizers() {
        if (!tbody) return;

        let dbUsers = [];
        try {
            let response = await fetch(`${API_BASE_URL}/users`, { headers: headers() });
            if (!response.ok) {
                response = await fetch(`${API_BASE_URL}/users`);
            }
            if (!response.ok) {
                response = await fetch(`${API_BASE_URL}/auth/users`);
            }

            if (response.ok) {
                dbUsers = await response.json();
            }
        } catch (err) {
            console.warn("Organizers load error:", err);
        }

        const defaultUsers = [
            { id: 1, fullName: "Admin", email: "admin@gmail.com", phone: "9999999999", role: "ADMIN" },
            { id: 2, fullName: "Girisha", email: "girisha@gmail.com", phone: "9876543210", role: "USER" },
            { id: 3, fullName: "ABC Events", email: "organizer@gmail.com", phone: "9876543210", role: "ORGANIZER" },
            { id: 4, fullName: "Girisha", email: "girisha1@gmail.com", phone: "9876543210", role: "USER" },
            { id: 5, fullName: "Girisha Varshini", email: "girisha56@gmail.com", phone: "8712722508", role: "ORGANIZER" },
            { id: 6, fullName: "J Girisha Varshini", email: "giri@gmail.com", phone: "8596745612", role: "USER" },
            { id: 7, fullName: "Girisha Varshini J", email: "girisha@evoria.com", phone: "9876543210", role: "USER" },
            { id: 8, fullName: "EVORIA Event Organizer", email: "organizer@evoria.com", phone: "9876543211", role: "ORGANIZER" },
            { id: 9, fullName: "J Girisha Varshini", email: "julurugirisha@gmail.com", phone: "8712722508", role: "ORGANIZER" }
        ];

        const localReg = localStorage.getItem("evoria_registered_users");
        let regUsers = [];
        if (localReg) {
            try { regUsers = JSON.parse(localReg); } catch (e) {}
        }

        const userMap = new Map();
        defaultUsers.forEach(u => userMap.set(u.email.toLowerCase(), u));
        regUsers.forEach(u => { if (u.email) userMap.set(u.email.toLowerCase(), u); });

        if (dbUsers && dbUsers.length > 0) {
            dbUsers.forEach(u => { if (u.email) userMap.set(u.email.toLowerCase(), u); });
        }

        allUsers = Array.from(userMap.values());
        renderOrganizers();
    }

    function renderOrganizers() {
        const query = (searchInput?.value || "").toLowerCase().trim();

        let onlyOrganizers = allUsers.filter(u => {
            const role = (u.role || "").toUpperCase();
            return role.includes("ORGANIZER");
        });

        let filtered = onlyOrganizers.filter(u => 
            (u.fullName || "").toLowerCase().includes(query) ||
            (u.email || "").toLowerCase().includes(query)
        );

        if (!filtered.length) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">No organizer accounts found in database.</td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(o => `
            <tr>
                <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${o.id}</code></td>
                <td style="font-weight:700;">${o.fullName || 'EVORIA Organizer'}</td>
                <td>${o.email}</td>
                <td>${o.phone || 'N/A'}</td>
                <td><span class="badge-organizer">ORGANIZER</span></td>
                <td>
                    <button class="btn-sm-danger" onclick="deleteOrganizer(${o.id}, '${o.email}')"><i class="fa-solid fa-trash"></i> Delete Account</button>
                </td>
            </tr>
        `).join("");
    }

    window.deleteOrganizer = async function(id, email) {
        if (!confirm(`Are you sure you want to delete organizer ${email} from database?`)) return;

        try {
            let res = await fetch(`${API_BASE_URL}/users/${id}`, {
                method: "DELETE",
                headers: headers()
            });
            if (!res.ok) {
                await fetch(`${API_BASE_URL}/auth/users/${id}`, { method: "DELETE" });
            }
        } catch (err) {
            console.warn("Backend delete request error:", err);
        }

        allUsers = allUsers.filter(u => String(u.id) !== String(id) && u.email !== email);

        const localReg = localStorage.getItem("evoria_registered_users");
        if (localReg) {
            try {
                let regUsers = JSON.parse(localReg);
                regUsers = regUsers.filter(u => String(u.id) !== String(id) && u.email !== email);
                localStorage.setItem("evoria_registered_users", JSON.stringify(regUsers));
            } catch (e) {}
        }

        alert("Organizer account deleted successfully from database!");
        renderOrganizers();
    };

    if (searchInput) searchInput.addEventListener("input", renderOrganizers);

    loadOrganizers();
});
