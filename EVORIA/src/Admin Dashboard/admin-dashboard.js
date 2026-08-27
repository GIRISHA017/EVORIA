const API_BASE_URL = window.ENV_API_URL || "http://localhost:8080";

document.addEventListener("DOMContentLoaded", () => {
    let users = [];
    let events = [];
    let payments = [];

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

    async function loadAdminMetrics() {
        let dbUsers = [];
        try {
            let res = await fetch(`${API_BASE_URL}/users`, { headers: headers() });
            if (!res.ok) res = await fetch(`${API_BASE_URL}/users`);
            if (!res.ok) res = await fetch(`${API_BASE_URL}/auth/users`);
            if (res.ok) dbUsers = await res.json();
        } catch (e) {
            console.warn("Users fetch offline:", e);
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

        users = Array.from(userMap.values());

        // 2. Fetch Events
        try {
            const res = await fetch(`${API_BASE_URL}/events`);
            if (res.ok) events = await res.json();
        } catch (e) {}

        // 3. Fetch Payments
        try {
            const res = await fetch(`${API_BASE_URL}/payments`, { headers: headers() });
            if (res.ok) payments = await res.json();
        } catch (e) {}

        const totalUsers = users.length;
        const totalOrganizers = users.filter(u => (u.role || "").toUpperCase().includes("ORGANIZER")).length;
        const totalEvents = events.length;

        let totalRevenue = 0;
        payments.forEach(p => { totalRevenue += Number(p.amount || 89); });

        document.getElementById("metricTotalUsers").textContent = totalUsers;
        document.getElementById("metricTotalOrganizers").textContent = totalOrganizers;
        document.getElementById("metricTotalEvents").textContent = totalEvents;
        document.getElementById("metricTotalRevenue").textContent = `₹${totalRevenue.toLocaleString("en-IN")}`;

        const usersTable = document.getElementById("usersOverviewTable");
        if (usersTable) {
            usersTable.innerHTML = users.map(u => {
                const role = (u.role || "USER").toUpperCase();
                const badgeClass = role === "ADMIN" ? "badge-admin" : (role.includes("ORGANIZER") ? "badge-organizer" : "badge-user");

                return `
                    <tr>
                        <td><code style="font-family:'JetBrains Mono'; font-weight:700; color:var(--primary-light);">#${u.id}</code></td>
                        <td style="font-weight:700;">${u.fullName || 'User'}</td>
                        <td>${u.email}</td>
                        <td>${u.phone || 'N/A'}</td>
                        <td><span class="badge ${badgeClass}">${role}</span></td>
                    </tr>
                `;
            }).join("");
        }
    }

    loadAdminMetrics();
});
